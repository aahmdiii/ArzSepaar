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
    TruncMonth,
)
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import APIException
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
    HTTP_403_FORBIDDEN,
    HTTP_404_NOT_FOUND,
    HTTP_400_BAD_REQUEST,
)
from rest_framework.viewsets import (
    ModelViewSet,
    ReadOnlyModelViewSet,
    GenericViewSet,
)

from sun.applications.gateway.gateway.crypto.exceptions import ServiceUnavailable
from sun.applications.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Shop,
    Transaction,
    Withdrawal,
    Payment,
)
from sun.applications.gateway.gateway.crypto.serializers import (
    CoinSerializer,
    MonthlyAverageSerializer,
    NetworkSerializer,
    OrderSerializer,
    WithdrawalSerializer,
    ValidateWithdrawalSerializer,
    PublicCoinSerializer,
    PublicNetworkPercentageSerializer,
    PublicOrderSerializer,
    ShopSerializer,
    TotalRevenueSerializer,
    TransactionSerializer,
    SelfShopSerializer,
    SelfCreateShopWithPasswordSerializer,
    SelfUpdateShopWithPasswordSerializer,
    SelfWithdrawalSerializer,
    PublicTransactionSerializer,
    BalanceSerializer, PaymentSerializer, PublicPaymentSerializer, PublicPaymentGenerateSerializer,
    PublicShopOrderSerializer,
)
from sun.applications.gateway.gateway.crypto.settings import (
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE, FAKE_WALLET,
)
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


def calculate_total_transactions_income(shop_id: str) -> int:
    # check shop validation
    try:
        Shop.objects.get(id=shop_id)
    except ObjectDoesNotExist:
        raise ValidationError(
            message=f"{shop_id} invalid shop id."
        )

    # orders
    countable_orders = Order.objects.filter(
        shop=shop_id,
        status=Order.Status.COMPLETED
    )

    orders_total_worth = countable_orders.aggregate(Sum("fiat_amount"))[
        "fiat_amount__sum"
    ]

    orders_total_worth_int: int
    if orders_total_worth is None:
        orders_total_worth_int = 0
    else:
        orders_total_worth /= (10 ** PRICE_DECIMALS)
        orders_total_worth_int = orders_total_worth

    # withdrawals
    countable_withdrawals = Withdrawal.objects.filter(
        ~Q(status=Order.Status.CANCELED) and Q(shop=shop_id)
    )
    withdrawals_total_worth = countable_withdrawals.aggregate(
        Sum("fiat_amount"))["fiat_amount__sum"]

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
        "order__verified_at": ["isnull"],
        "order__rejected_at": ["isnull"],
    }


class TransactionViewSet(ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer

    def create(self, request, *args, **kwargs) -> Response:
        serializer = TransactionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data["type"] == Transaction.Type.DEPOSIT:
            order = (
                Order.objects.filter(address=serializer.validated_data["receiver"]).first()
            )

            # calculate transaction fiat_amount
            serializer.validated_data["fiat_amount"] = (
                serializer.validated_data["amount"] * serializer.validated_data["coin"].price //
                10 ** serializer.validated_data["coin"].decimals
            )

            # check transaction coin validation
            if not order:
                serializer.validated_data["type"] = Transaction.Type.ORPHAN
                serializer.save()
                # TODO: Raise DRF exception
                return Response({"message": "Order not found"}, status=HTTP_404_NOT_FOUND)
            elif order.coin == serializer.validated_data["coin"]:
                order.received_amount += serializer.validated_data["amount"]

                # TODO this should be a little less severe to decide
                #  whether a series of payments are valid or not
                #  for example $100 order should be accepted at $99.5
                if order.received_amount >= order.expected_amount:
                    order.verified_at = timezone.now()

                    # send signal to transporter to withdraw assets in small wallets
                    transaction = {
                        "sender": serializer.validated_data["sender"],
                        "receiver": serializer.validated_data["receiver"],
                        "amount": float(serializer.validated_data["amount"]),
                        "coin": serializer.validated_data["coin"].code,
                        "time": str(serializer.validated_data["block_date"]),
                    }

                    send_queue = RabbitAdapter(
                        connection=rabbit_connection,
                        queue=f"{order.network.queue_abbreviation}-send-transactions",
                    )
                    bank_queue = RabbitAdapter(
                        connection=rabbit_connection,
                        queue=f"{order.network.queue_abbreviation}-bank-transactions",
                    )

                    send_queue.publish(transaction)
                    bank_queue.publish(transaction)

                order.save()
            else:
                serializer.validated_data["type"] = Transaction.Type.UNWANTED
            serializer.save()
            return Response(serializer.data, status=HTTP_201_CREATED)
        else:
            serializer.validated_data["type"] = Transaction.Type.UNWANTED
            serializer.save()
            # TODO: Raise DRF exception
            return Response(serializer.data, status=HTTP_400_BAD_REQUEST)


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
    queryset = Coin.objects.all()
    serializer_class = PublicCoinSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at"]


class PublicOrderViewSet(RetrieveModelMixin, GenericViewSet):
    queryset = Order.objects.all()
    serializer_class = PublicOrderSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicPaymentGenerateSerializer,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        serializer = PublicPaymentGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        order = get_object_or_404(Order, pk=pk)

        # TODO: we can move this logic to adapter
        network = validated_data["network"]
        if not FAKE_WALLET:
            try:
                # TODO: Replace this with a suitable adapter
                resp = requests.get(network.api_endpoint)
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
            # TODO: use ValidationError
            raise APIException(
                detail=f"{network.name} network is not valid for selected coin",
            )

        fiat_amount: int = order.fiat_amount
        # TODO: network fee and fluctuate should be added to expected amount
        expected_amount = (fiat_amount * 10 ** coin.decimals) // coin.price

        payment = Payment.objects.create(
            order=order,
            network=network,
            coin=coin,
            expected_amount=expected_amount,
            private_key=wallet["private_key"],
            address=wallet["address"],
        )

        serializer = PublicPaymentSerializer(payment)
        return Response(serializer.data)


class PublicPaymentViewSet(ReadOnlyModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PublicPaymentSerializer


class PublicTransactionViewSet(ListModelMixin, GenericViewSet):
    permission_classes = [IsAuthenticated]
    queryset = Transaction.objects.all()
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at"]

    def list(self, request, **kwargs):
        if "address" not in request.query_params:
            return Response(None, status=HTTP_403_FORBIDDEN)

        receiver = request.query_params["address"]
        queryset = self.queryset.filter(
            receiver=receiver,

            # TODO this should be deleted
            #  there should be another way to filter deposit transactions
            #  filter should also handle withdraws
            type=Transaction.Type.DEPOSIT
        )

        serializer = PublicTransactionSerializer(queryset, many=True)
        return Response(serializer.data)


# endregion


# region Selves
class SelfOrderViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = Order.objects.all()
    serializer_class = PublicOrderSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop__name": ["exact"],
        "shop": ["exact"],
        "network": ["exact"],
        "network__name": ["exact"],
        "coin": ["exact"],
        "coin__name": ["exact"],
        "created_at": ["gt", "lt"],
        "reference": ["exact"],
        "status": ["exact"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    @action(
        detail=False,
        serializer_class=PublicNetworkPercentageSerializer,
        url_path="network-percentage",
    )
    def network_percentage(self, request: Request) -> Response:
        orders = self.filter_queryset(self.get_queryset())
        if "shop" in request.query_params:
            orders = orders.filter(
                shop=request.query_params["shop"]
            )

        countable_orders = (
            orders
            .prefetch_related("network")
            .filter(status=Order.Status.COMPLETED)
        )
        orders_total_worth = countable_orders.aggregate(Sum("fiat_amount"))[
            "fiat_amount__sum"
        ]

        orders_grouped_by = countable_orders.values("network").annotate(
            network_total=Sum("fiat_amount") / (10 ** PRICE_DECIMALS),
            network_name=F("network__name"),
            coin_code=F("coin__code"),
        )

        orders_grouped_by_extended = orders_grouped_by.annotate(
            network_total_float=Cast(
                "network_total", output_field=FloatField()
            )
        )

        results: list = []
        if orders_total_worth:
            orders_total_worth /= (10 ** PRICE_DECIMALS)
            results = orders_grouped_by_extended.annotate(
                percent=(F("network_total_float") / orders_total_worth) * 100
            )

        serializer = PublicNetworkPercentageSerializer(results, many=True)

        return Response(serializer.data)

    @action(
        detail=False,
        serializer_class=TotalRevenueSerializer,
        url_path="total",
    )
    def total(self, request: Request) -> Response:
        orders = self.filter_queryset(self.get_queryset())
        if "shop" in request.query_params:
            orders = orders.filter(
                shop=request.query_params["shop"]
            )

        countable_orders = orders.filter(
            status=Order.Status.COMPLETED
        )
        orders_total_worth = countable_orders.aggregate(Sum("fiat_amount"))[
            "fiat_amount__sum"
        ]

        orders_total_worth_int: int
        if orders_total_worth is None:
            orders_total_worth_int = 0
        else:
            orders_total_worth /= (10 ** PRICE_DECIMALS)
            orders_total_worth_int = orders_total_worth

        result = {"total": int(orders_total_worth_int)}

        serializer = TotalRevenueSerializer(result, many=False)

        return Response(serializer.data)

    @action(
        detail=False,
        serializer_class=MonthlyAverageSerializer,
        url_path="monthly-average",
    )
    def monthly_average(self, request: Request) -> Response:
        orders = self.filter_queryset(self.get_queryset())
        if "shop" in request.query_params:
            orders = orders.filter(
                shop=request.query_params["shop"]
            )

        # convert datetime to only months as formatted_date
        # group by formatted_date and sum values
        countable_orders_per_month = (
            orders
            .filter(status=Order.Status.COMPLETED)
            .annotate(formatted_month=TruncMonth("created_at"))
            .values("formatted_month")
            .annotate(per_month=Sum("fiat_amount") / (10 ** PRICE_DECIMALS))
        )

        # average all groups total
        total_countable_orders = [
            v["per_month"] for v in countable_orders_per_month.values()
        ]

        orders_average_worth: float = 0
        if len(total_countable_orders):
            orders_average_worth = sum(total_countable_orders) / len(
                total_countable_orders
            )

        result = {"average": int(orders_average_worth)}

        serializer = MonthlyAverageSerializer(result, many=False)

        return Response(serializer.data)


class SelfShopViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SelfShopSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = [
        "name"
    ]

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return Shop.objects.filter(owner=user).all()

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfCreateShopWithPasswordSerializer,
        url_path="create-with-password",
    )
    def create_with_password(self, request: Request) -> Response:
        data = dict(request.data)
        password = data.pop("password")
        is_valid = self.request.user.check_password(password)
        if not is_valid:
            return Response(None, status=status.HTTP_403_FORBIDDEN, )

        data = {
            **data,
            "owner": request.user.id,
            "is_shop_active": True,
        }

        serializer = ShopSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfUpdateShopWithPasswordSerializer,
        url_path="update-with-password",
    )
    def update_with_password(
        self,
        request: Request,
        pk=None,
    ) -> Response:
        instance: Shop
        try:
            instance = Shop.objects.get(id=pk)
        except ValidationError:
            return Response(None, status=status.HTTP_404_NOT_FOUND)

        data = dict(request.data)
        password = data.pop("password")
        is_valid = self.request.user.check_password(password)
        if not is_valid:
            return Response(None, status=status.HTTP_403_FORBIDDEN)

        data = {**data, "owner": request.user.id}

        # if boolean value is False
        # it will not be sent to viewset
        if "is_shop_active" not in data:
            data["is_shop_active"] = False

        if not data["name"]:
            data["name"] = instance.name

        serializer = ShopSerializer(
            instance=instance,
            data=data
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_201_CREATED)

    @action(
        detail=True,
        serializer_class=BalanceSerializer,
        url_path="balance",
    )
    def balance(self, request: Request, pk=None) -> Response:
        # orders
        result = {"balance": calculate_total_transactions_income(shop_id=pk)}
        serializer = BalanceSerializer(result, many=False)

        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=MonthlyAverageSerializer,
        url_path="monthly-average",
    )
    def monthly_average(self, request: Request, pk=None) -> Response:
        # orders
        start = timezone.now() - timedelta(days=30)
        countable_orders = Order.objects.filter(
            shop=pk,
            status=Order.Status.COMPLETED,
            created_at__gt=start
        )
        orders_total_worth = countable_orders.aggregate(Sum("fiat_amount"))[
            "fiat_amount__sum"
        ]

        orders_total_worth_int: int
        if orders_total_worth is None:
            orders_total_worth_int = 0
        else:
            orders_total_worth /= (10 ** PRICE_DECIMALS)
            orders_total_worth_int = orders_total_worth

        result = {"average": int(orders_total_worth_int / 30)}

        serializer = MonthlyAverageSerializer(result, many=False)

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
        Shop.objects.filter(owner=request.user).update(is_shop_default=False)

        # set selected shop to default
        instance = Shop.objects.get(id=pk)
        instance.is_shop_default = True
        instance.save()

        serializer = SelfShopSerializer(instance, many=False)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicShopOrderSerializer,
        url_path="generate-order",
    )
    def generate_order(self, request: Request, pk=None) -> Response:
        serializer = PublicShopOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(Shop, pk=pk)

        fiat_amount = validated_data["amount"] * 10 ** PRICE_DECIMALS

        order = Order.objects.create(
            shop=shop,
            fiat_amount=fiat_amount,
            method=Order.Method.ONLINE,
        )

        serializer = PublicOrderSerializer(order)
        return Response(serializer.data)


class SelfWithdrawalViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    CreateModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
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

        # calculate expected_amount
        input_fiat_amount = serializer.validated_data["fiat_amount"]
        serializer.validated_data["fiat_amount"] *= 10 ** PRICE_DECIMALS
        expected_amount = (
            serializer.validated_data["fiat_amount"] /
            coin.price * 10 ** coin.decimals
        )
        serializer.validated_data["expected_amount"] = expected_amount

        # check withdraw validation wrt balance
        balance = calculate_total_transactions_income(shop_id=shop.id)
        if input_fiat_amount > balance:
            raise ValidationError("Withdraw value cannot be more than balance")

        serializer.validated_data["expected_amount"] = expected_amount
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
