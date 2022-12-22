from datetime import timedelta
from uuid import uuid4

import requests
# TODO: Replace Django exceptions with DRF ones
from django.core.exceptions import ObjectDoesNotExist
from django.core.exceptions import ValidationError
from django.db.models import (
    F,
    Q,
    Sum,
    FloatField,
    QuerySet,
)
from django.db.models.functions import (
    Cast,
)
from django.http import QueryDict
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.mixins import (
    RetrieveModelMixin,
    ListModelMixin,
    CreateModelMixin,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.status import (
    HTTP_200_OK,
    HTTP_201_CREATED,
)
from rest_framework.viewsets import (
    ModelViewSet,
    ReadOnlyModelViewSet,
    GenericViewSet,
)

from sun.applications.gateway.gateway.crypto.exceptions import (
    ServiceUnavailable,
    InvalidCoin,
    InvalidNetwork,
    EmptyWebhook,
    Duplicate,
)
from sun.applications.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Shop,
    Deposit,
    Withdrawal,
    Payment,
)
from sun.applications.gateway.gateway.crypto.serializers import (
    CoinSerializer,
    NetworkSerializer,
    OrderSerializer,
    WithdrawalSerializer,
    ValidateWithdrawalSerializer,
    ShopSerializer,
    PaymentSerializer,
    DepositSerializer,
    PublicCoinSerializer,
    PublicOrderSerializer,
    PublicPaymentSerializer,
    PublicOrderGeneratePaymentSerializer,
    SelfShopGenerateOrderSerializer,
    SelfShopNetworkPercentageSerializer,
    SelfShopMonthlyAverageSerializer,
    SelfShopSerializer,
    SelfShopCreateWithPasswordSerializer,
    SelfShopUpdateWithPasswordSerializer,
    SelfShopBalanceSerializer,
    SelfWithdrawalSerializer,
    SelfPaymentSerializer,
    PublicFeeSerializer,
    SelfOrderSerializer,
    BaseOrderSerializer,
    SelfDepositSerializer,
)
from sun.applications.gateway.gateway.crypto.settings import (
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE,
    FAKE_WALLET,
    HOOKER_QUEUE,
    DISABLE_WITHDRAW,
)
from sun.infrastructures.microservices.hooker import HookerAdapter
from sun.infrastructures.queue.rabbit import (
    RabbitConnection,
    RabbitAdapter,
)

# region helpers
# TODO: replace these with microservices adapter
rabbit_connection = RabbitConnection(url=RABBIT_URL)
withdraw_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=WITHDRAW_RABBIT_QUEUE,
)

hooker = HookerAdapter(rabbit_url=RABBIT_URL, queue=HOOKER_QUEUE)


def calculate_total_transactions_income(shop_id: str) -> int:
    # check shop validation
    get_object_or_404(Shop, id=shop_id)

    # orders
    countable_orders = Order.objects.filter(
        shop=shop_id,
        status=Order.Status.COMPLETED,
    )

    orders_total_worth = countable_orders.aggregate(
        Sum("expected_fiat")
    )["expected_fiat__sum"]

    orders_total_worth_int: int
    if orders_total_worth is None:
        orders_total_worth_int = 0
    else:
        orders_total_worth /= (10 ** PRICE_DECIMALS)
        orders_total_worth_int = orders_total_worth

    # withdrawals
    countable_withdrawals = Withdrawal.objects.filter(
        ~Q(status=Order.Status.EXPIRED) and Q(shop=shop_id)
    )
    withdrawals_total_worth = countable_withdrawals.aggregate(
        Sum("fiat_amount")
    )["fiat_amount__sum"]

    withdrawals_total_worth_int: int
    if withdrawals_total_worth is None:
        withdrawals_total_worth_int = 0
    else:
        withdrawals_total_worth /= (10 ** PRICE_DECIMALS)
        withdrawals_total_worth_int = withdrawals_total_worth

    balance = int(orders_total_worth_int) - int(withdrawals_total_worth_int)
    return balance


# endregion


# region Core
class ShopViewSet(ModelViewSet):
    queryset = Shop.objects.all()
    serializer_class = ShopSerializer


class NetworkViewSet(ModelViewSet):
    queryset = Network.objects.all()
    serializer_class = NetworkSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["name"]


class CoinViewSet(ModelViewSet):
    queryset = Coin.objects.all()
    serializer_class = CoinSerializer


class OrderViewSet(ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer


class PaymentViewSet(ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = {
        "address": ["exact"],
        "network": ["exact"],
        "network__name": ["exact"],
        "coin": ["exact"],
        "coin__name": ["exact"],
        "created_at": ["gt"],
        "completed_at": ["isnull"],
        "expired_at": ["isnull"],
        "due_date": ["lt", "gt"],
    }


class DepositViewSet(ModelViewSet):
    queryset = Deposit.objects.all()
    serializer_class = DepositSerializer

    def create(self, request, *args, **kwargs) -> Response:
        # TODO: We do 3 database transaction here but they are not atomic
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # validate payment of the deposit
        payment = get_object_or_404(
            Payment,
            address=serializer.validated_data["receiver"],
        )
        if payment.coin != serializer.validated_data["coin"]:
            raise InvalidCoin()

        # cast values and calculate the fiat amount
        amount: int = serializer.validated_data["amount"]
        price: int = serializer.validated_data["coin"].price
        decimals: int = serializer.validated_data["coin"].decimals
        fiat_amount = (amount * price) // (10 ** decimals)

        # TODO: Maybe we can find a way to call the super
        serializer.save(payment=payment, fiat_amount=fiat_amount)

        # cast value and calculate the received amount
        payment.received_crypto += amount
        if not payment.deposited_at:
            payment.deposited_at = timezone.now()
        payment.save()

        order: Order = payment.order
        order.received_fiat += fiat_amount

        if payment.received_crypto >= payment.expected_crypto:
            payment.completed_at = timezone.now()
            payment.save()

            # TODO: We really should use an adapter here
            # send signal to transporter to withdraw assets in small wallets
            transaction = {
                "sender": serializer.validated_data["sender"],
                "receiver": serializer.validated_data["receiver"],
                "amount": int(payment.received_crypto),
                "coin": serializer.validated_data["coin"].code,
                "time": str(serializer.validated_data["block_date"]),
            }

            network: Network = payment.network
            send_queue = RabbitAdapter(
                connection=rabbit_connection,
                queue=f"{network.queue_abbreviation}-send-transactions",
            )
            bank_queue = RabbitAdapter(
                connection=rabbit_connection,
                queue=f"{network.queue_abbreviation}-bank-transactions",
            )

            order: Order = payment.order
            shop: Shop = order.shop

            hooker.publish_hook({
                "url": shop.webhook_url,
                "order": {
                    "id": str(order.id),
                    "reference": order.reference,
                    "status": order.status.name,
                    "expected_fiat": order.standard_expected_fiat(),
                    "received_fiat": order.standard_received_fiat(),
                    "expected_crypto": order.payment.standard_expected_crypto(),
                    "received_crypto": order.payment.standard_received_crypto(),
                    "network_name": order.payment.network.name,
                    "coin_code": order.payment.coin.code,
                    "order_created_at": str(order.created_at),
                    "payment_created_at": str(order.payment.created_at),
                },
            })

            send_queue.publish(transaction)
            bank_queue.publish(transaction)

        headers = self.get_success_headers(serializer.data)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )


class WithdrawalViewSet(ModelViewSet):
    queryset = Withdrawal.objects.all()
    serializer_class = WithdrawalSerializer

    @action(
        detail=True,
        serializer_class=ValidateWithdrawalSerializer,
        url_path="validate",
        methods=["post"]
    )
    def validate(self, request: Request, pk=None) -> Response:
        data = dict(request.data)
        withdrawal: Withdrawal
        try:
            instance = Withdrawal.objects.get(id=pk)
        except ValidationError:
            return Response(None, status=status.HTTP_404_NOT_FOUND)

        data = {
            **data,
            "id": instance.id,
        }

        serializer = ValidateWithdrawalSerializer(
            instance=instance,
            data=data
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_200_OK)


# endregion


# region public


class PublicCoinViewSet(ReadOnlyModelViewSet):
    throttle_scope = 'public'
    queryset = Coin.objects.all()
    serializer_class = PublicCoinSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at"]


class PublicOrderViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = 'public'
    queryset = Order.objects.all()
    serializer_class = PublicOrderSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicOrderGeneratePaymentSerializer,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        serializer = PublicOrderGeneratePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        order = get_object_or_404(Order, pk=pk)
        if hasattr(order, 'payment'):
            raise Duplicate("duplicate payment, please create another order")

        # TODO: we can move this logic to adapter
        network = validated_data["network"]
        if not FAKE_WALLET:
            try:
                # TODO: Replace this with a suitable adapter
                resp = requests.get(f'{network.api_endpoint}wallet/')
                wallet = resp.json()
            except requests.exceptions.ConnectionError:
                raise ServiceUnavailable(
                    detail=f"{network.name} API is unavailable"
                )
        else:
            wallet = {
                "address": str(uuid4()),
                "private_key": str(uuid4()),
            }

        # TODO: we can use serializer validation for this purpose
        coin = validated_data["coin"]
        try:
            coin.networks.get(id=network.id)
        except ObjectDoesNotExist:
            raise InvalidNetwork(
                detail=f"{network.name} network is not valid for selected coin",
            )

        expected_fiat: int = order.expected_fiat
        # TODO: network fee and fluctuate should be added to expected amount
        expected_crypto = (expected_fiat * 10 ** coin.decimals) // coin.price

        payment = Payment(
            order=order,
            network=network,
            coin=coin,
            expected_crypto=expected_crypto,
            private_key=wallet["private_key"],
            address=wallet["address"],
        )
        payment.save()

        serializer = PublicPaymentSerializer(payment)
        return Response(serializer.data)


class PublicPaymentViewSet(ReadOnlyModelViewSet):
    throttle_scope = 'public'
    queryset = Payment.objects.all()
    serializer_class = PublicPaymentSerializer


class PublicFeeViewSet(ReadOnlyModelViewSet):
    queryset = Coin.objects.all().prefetch_related('networks')
    serializer_class = PublicFeeSerializer


# endregion


# region Selves

class SelfOrderViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = Order.objects.all()
    serializer_class = SelfOrderSerializer

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)


class SelfPaymentViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = 'self'
    queryset = Payment.objects.all()
    serializer_class = SelfPaymentSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "order__shop": ["exact"],
        "coin__code": ["exact"],
        "order__reference": ["exact"],
        "order__status": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(order__shop__owner=self.request.user.pk)


class SelfShopViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = 'self'
    serializer_class = SelfShopSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = {
        "created_at": ["gt", "lt"],
    }

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return Shop.objects.filter(owner=user).all()

    @action(
        detail=True,
        serializer_class=SelfShopNetworkPercentageSerializer,
        url_path="network-percentage",
    )
    def network_percentage(self, request: Request, pk=None) -> Response:
        shop = get_object_or_404(Shop, pk=pk)
        orders = Order.objects.filter(
            shop=shop
        )

        countable_orders = (
            orders
            .prefetch_related("payment")
            .filter(status=Order.Status.COMPLETED)
        )

        if "created_at__gt" in request.query_params:
            countable_orders = countable_orders.filter(
                created_at__gt=request.query_params["created_at__gt"],
            )
        if "created_at__lt" in request.query_params:
            countable_orders = countable_orders.filter(
                created_at__lt=request.query_params["created_at__lt"],
            )

        orders_total_worth = countable_orders.aggregate(Sum("expected_fiat"))[
            "expected_fiat__sum"
        ]

        orders_grouped_by = countable_orders.values("payment__network").annotate(
            network_total=Sum("expected_fiat") / (10 ** PRICE_DECIMALS),
            network_name=F("payment__network__name"),
            coin_code=F("payment__coin__code"),
        )

        orders_grouped_by_extended = orders_grouped_by.annotate(
            network_total_float=Cast(
                "network_total", output_field=FloatField()
            )
        )

        orders_grouped_by_extended = orders_grouped_by_extended.order_by(
            "-network_total",
        )

        results: list = []
        if orders_total_worth:
            orders_total_worth /= (10 ** PRICE_DECIMALS)
            results = orders_grouped_by_extended.annotate(
                percent=(F("network_total_float") / orders_total_worth) * 100
            )

        serializer = SelfShopNetworkPercentageSerializer(results, many=True)

        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfShopCreateWithPasswordSerializer,
        url_path="create-with-password",
    )
    def create_with_password(self, request: Request) -> Response:
        validator_serializer = SelfShopCreateWithPasswordSerializer(
            data=request.data,
        )
        validator_serializer.is_valid(raise_exception=True)

        request_data = request.data  # We need to do this to avoid type error!
        if isinstance(request_data, QueryDict):
            data = request_data.dict()
        else:
            data = dict(request_data)
        password = data.pop("password")
        is_valid = self.request.user.check_password(password)
        if not is_valid:
            return Response(None, status=status.HTTP_403_FORBIDDEN)

        data = {
            **data,
            "owner": request.user.id,
            "active": True,
        }

        serializer = ShopSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopUpdateWithPasswordSerializer,
        url_path="update-with-password",
    )
    def update_with_password(
        self,
        request: Request,
        pk=None,
    ) -> Response:
        instance: Shop = get_object_or_404(Shop, pk=pk)

        validator_serializer = SelfShopUpdateWithPasswordSerializer(
            data=request.data,
        )
        validator_serializer.is_valid(raise_exception=True)

        request_data = request.data  # We need to do this to avoid type error!
        if isinstance(request_data, QueryDict):
            data = request_data.dict()
        else:
            data = dict(request_data)

        password = data.pop("password")
        is_valid = self.request.user.check_password(password)
        if not is_valid:
            return Response(None, status=status.HTTP_403_FORBIDDEN)

        data = {**data, "owner": request.user.id}

        # if boolean value is False
        # it will not be sent to ViewSet
        if "active" not in data:
            data["active"] = False

        if not data["name"]:
            data["name"] = instance.name

        if not data["webhook_url"]:
            data["webhook_url"] = instance.webhook_url

        serializer = ShopSerializer(
            instance=instance,
            data=data
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_201_CREATED)

    @action(
        detail=True,
        serializer_class=SelfShopBalanceSerializer,
        url_path="balance",
    )
    def balance(self, request: Request, pk=None) -> Response:
        # orders
        result = {"balance": calculate_total_transactions_income(shop_id=pk)}
        serializer = SelfShopBalanceSerializer(result, many=False)

        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=SelfShopMonthlyAverageSerializer,
        url_path="monthly-average",
    )
    def monthly_average(self, request: Request, pk=None) -> Response:
        # orders
        start = timezone.now() - timedelta(days=30)
        countable_orders = Order.objects.filter(
            shop=pk,
            status=Order.Status.COMPLETED,
            created_at__gt=start,
        )
        orders_total_worth = countable_orders.aggregate(Sum("expected_fiat"))[
            "expected_fiat__sum"
        ]

        orders_total_worth_int: int
        if orders_total_worth is None:
            orders_total_worth_int = 0
        else:
            orders_total_worth /= (10 ** PRICE_DECIMALS)
            orders_total_worth_int = orders_total_worth

        result = {"average": int(orders_total_worth_int / 30)}

        serializer = SelfShopMonthlyAverageSerializer(result, many=False)

        return Response(serializer.data)

    @action(
        methods=["get"],
        detail=True,
        serializer_class=SelfShopSerializer,
        url_path="default",
    )
    def default(self, request: Request, pk=None) -> Response:
        try:
            Shop.objects.get(id=pk)
        except ValidationError:
            return Response(None, status=status.HTTP_404_NOT_FOUND)

        # set all shops to not default
        Shop.objects.filter(owner=request.user).update(default=False)

        # set selected shop to default
        instance = Shop.objects.get(id=pk)
        instance.default = True
        instance.save()

        serializer = SelfShopSerializer(instance, many=False)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopGenerateOrderSerializer,
        url_path="generate-order",
    )
    def generate_order(self, request: Request, pk=None) -> Response:
        serializer = SelfShopGenerateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(Shop, pk=pk)
        if not shop.webhook_url:
            raise EmptyWebhook()

        expected_fiat = int(validated_data["amount"] * 10 ** PRICE_DECIMALS)

        order = Order.objects.create(
            shop=shop,
            expected_fiat=expected_fiat,
            method=Order.Method.ONLINE,
        )

        serializer = BaseOrderSerializer(order)
        return Response(serializer.data)


class SelfDepositViewSet(ReadOnlyModelViewSet):
    serializer_class = SelfDepositSerializer
    permission_classes = [IsAuthenticated]
    throttle_scope = 'self'
    queryset = Deposit.objects.all()
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = {
        "payment": ["exact"],
    }

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(
            payment__order__shop__owner=self.request.user.pk,
        )


class SelfWithdrawalViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    CreateModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    throttle_scope = 'self'
    queryset = Withdrawal.objects.all()
    serializer_class = SelfWithdrawalSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop__name": ["exact"],
        "shop": ["exact"],
        "network": ["exact"],
        "network__name": ["exact"],
        "coin": ["exact"],
        "coin__name": ["exact"],
        "created_at": ["gt", "lt"],
        "external_reference": ["exact"],
        "status": ["exact"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    def create(self, request, *args, **kwargs):
        if DISABLE_WITHDRAW:
            raise ServiceUnavailable()

        serializer = SelfWithdrawalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        shop = serializer.validated_data["shop"]
        coin = serializer.validated_data["coin"]
        network = serializer.validated_data["network"]

        # check network validation
        try:
            coin.networks.get(id=network.id)
        except ObjectDoesNotExist:
            raise ValidationError(
                message=f"{network.name} network is not valid for selected coin"
            )

        # check shop validation
        try:
            request.user.shops.get(id=shop.id)
        except ObjectDoesNotExist:
            raise ValidationError(
                message=f"{shop.name} shop does not belong to you"
            )

        # calculate expected_crypto
        input_fiat_amount = serializer.validated_data["expected_fiat"]
        serializer.validated_data["expected_fiat"] *= 10 ** PRICE_DECIMALS
        expected_amount = (
            serializer.validated_data["expected_fiat"] /
            coin.price * 10 ** coin.decimals
        )
        serializer.validated_data["expected_crypto"] = expected_amount

        # check withdraw validation wrt balance
        balance = calculate_total_transactions_income(shop_id=shop.id)
        if input_fiat_amount > balance:
            raise ValidationError("Withdraw value cannot be more than balance")

        serializer.validated_data["expected_crypto"] = expected_amount
        withdrawal = serializer.save()

        real_expected_amount = expected_amount / 10 ** coin.decimals
        # add to queue to be processed by binance
        withdraw_queue.publish({
            'withdrawal_id': str(withdrawal.id),
            'coin': coin.name,
            'network': network.name,
            'amount': round(real_expected_amount, coin.decimals),
            'address': serializer.validated_data["address"],
        })

        return Response(serializer.data)

# endregion
