import csv
import datetime
import json
from datetime import timedelta
from uuid import uuid4

import requests
# TODO: Replace Django exceptions with DRF ones
from django.core.exceptions import ObjectDoesNotExist
from django.core.exceptions import ValidationError
from django.db import IntegrityError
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
from django.http import QueryDict, HttpResponse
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

from backend.adapters.blockchain import BlockchainAdapter
from backend.libs.coinmarketcap import CoinMarketCapAdapter
from backend.libs.rabbit import (
    RabbitConnection,
    RabbitAdapter,
)
from backend.srvs.gateway.gateway.crypto.exceptions import (
    ServiceUnavailable,
    InvalidNetwork,
    EmptyWebhook,
    Duplicate,
    InsufficientNativeCoin,
    InvalidCoin,
)
from backend.srvs.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Shop,
    Deposit,
    Withdrawal,
    Payment,
    Fee,
    Transfer,
    Loan,
    Repay,
    Exchange,
)
from backend.srvs.gateway.gateway.crypto.serializers import (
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
    PublicFeeSerializer,
    SelfOrderSerializer,
    BaseOrderSerializer,
    SelfDepositSerializer,
    EmptySerializer,
    FeeSerializer,
    TransferSerializer,
    LoanSerializer,
    RepaySerializer,
    ExchangeSerializer,
    SelfExchangeSerializer,
)
from backend.srvs.gateway.gateway.crypto.settings import (
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE,
    FAKE_WALLET,
    DISABLE_WITHDRAW,
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
)

# region helpers
# TODO: replace these with microservices adapter
rabbit_connection = RabbitConnection(url=RABBIT_URL)
withdraw_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=WITHDRAW_RABBIT_QUEUE,
)
coin_market_cap = CoinMarketCapAdapter(
    coin_market_cap_api_url=COIN_MARKET_CAP_API_URL,
    coin_market_cap_secret_key=COIN_MARKET_CAP_SECRET_KEY,
)


def calculate_total_transactions_income(shop_id: str) -> int:
    # check shop validation
    get_object_or_404(Shop, id=shop_id)

    # orders
    orders: list[Order] = Order.objects.prefetch_related("payment").filter(
        shop=shop_id,
    )
    orders_total_worth = 0
    for order in orders:
        payment: Payment = order.payment
        if not payment:
            continue
        coin_price = payment.coin_price
        fee_crypto = payment.fee_crypto
        received_crypto = payment.received_crypto
        if received_crypto > 0:
            orders_total_worth += (
                (
                    (received_crypto - fee_crypto) /
                    10 ** payment.coin.decimals
                ) * coin_price
            )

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
    filterset_fields = ["name", "code"]


class CoinViewSet(ModelViewSet):
    queryset = Coin.objects.all()
    serializer_class = CoinSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["name", "code"]

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-prices",
    )
    def update_prices(self, request: Request, pk=None) -> Response:
        _ = request
        _ = pk
        del request, pk

        coins = Coin.objects.filter(disable=False)
        for coin in coins:
            price: int = coin_market_cap.get_coin_price(coin.code)
            coin.price = price
            coin.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


class OrderViewSet(ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-expired-statuses",
    )
    def update_expired_statuses(self, request: Request) -> Response:
        _ = request
        del request

        Order.objects.update_expired_statuses()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=False,
        url_path="update-statuses",
        serializer_class=EmptySerializer,
    )
    def update_statuses(self, request: Request) -> Response:
        _ = request
        del request

        payments = Payment.objects.filter(due_date__lt=timezone.now())
        for payment in payments:
            order = payment.order
            order.update_status()

        return Response(status=HTTP_200_OK)


class FeeViewSet(ModelViewSet):
    queryset = Fee.objects.all()
    serializer_class = FeeSerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-fees",
    )
    def update_fees(self, request: Request, pk=None) -> Response:
        _ = request
        _ = pk
        del request, pk

        fees = Fee.objects.filter(coin__disable=False)
        for fee in fees:
            blockchain = BlockchainAdapter(f'{fee.network.code}-api')
            fee_amount = blockchain.get_fee(fee.coin.code)
            fee.fee = fee_amount
            fee.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


class ExchangeViewSet(ModelViewSet):
    queryset = Exchange.objects.all()
    serializer_class = ExchangeSerializer


class PaymentViewSet(ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = {
        "address": ["exact"],
        "network": ["exact"],
        "network__code": ["exact"],
        "coin": ["exact"],
        "coin__name": ["exact"],
        "created_at": ["gt"],
        "completed_at": ["isnull"],
        "expired_at": ["isnull"],
        "due_date": ["lt", "gt"],
    }

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-expired-date",
    )
    def update_expired_date(self, request: Request) -> Response:
        _ = request
        del request

        Payment.objects.update_expired_date()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="transfer-or-loan",
    )
    def transfer_or_loan(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.transfer_or_loan()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="transfer",
    )
    def transfer(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.transfer()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="repay",
    )
    def repay(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.repay()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        url_path="extract-deposit",
        serializer_class=EmptySerializer,
    )
    def extract_deposit(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        address = payment.address
        network: Network = payment.network
        coin: Coin = payment.coin
        blockchain = BlockchainAdapter(f'{network.code}-api')
        transactions = blockchain.get_transaction(address)

        for tx in transactions:
            if address == tx['receiver'] and coin.code == tx['coin']:
                block_date = datetime.datetime.fromtimestamp(tx["time"])
                Deposit.objects.create(
                    transaction_hash=tx['hash'],
                    sender=tx['sender'],
                    receiver=tx['receiver'],
                    amount=tx['amount'],
                    coin=coin,
                    block_date=block_date,
                    payment=payment,
                )
                return Response(status=HTTP_201_CREATED)

        return Response(status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="extract-transactions",
        serializer_class=EmptySerializer,
    )
    def extract_transactions(self, request: Request, pk=None) -> Response:
        _ = request
        _ = pk
        del request, pk

        payments = Payment.objects.all().order_by('-created_at')
        for payment in payments:
            url = f'{payment.network.native_coin.code}-api'
            blockchain = BlockchainAdapter(url)
            transactions = blockchain.get_transaction(payment.address)

            for tx in transactions:
                deposit_condition = (
                    payment.address == tx['receiver'] and
                    payment.coin.code == tx['coin'] and
                    payment.enough(int(tx['amount']))
                )
                transfer_condition = (
                    payment.address == tx['sender'] and
                    payment.coin.code == tx['coin']
                )
                loan_condition = (
                    payment.network.bank_wallet == tx['sender'] and
                    tx['coin'] == payment.network.native_coin.code
                )
                repay_condition = (
                    payment.network.bank_wallet == tx['receiver'] and
                    payment.network.native_coin.code == tx['coin']
                )

                if deposit_condition:
                    model = Deposit
                elif transfer_condition:
                    model = Transfer
                elif loan_condition:
                    model = Loan
                elif repay_condition:
                    model = Repay
                else:
                    continue

                try:
                    block_date = timezone.datetime.fromtimestamp(tx["time"])
                    transaction = {
                        "transaction_hash": tx['hash'],
                        "sender": tx['sender'],
                        "receiver": tx['receiver'],
                        "amount": int(tx['amount']),
                        "coin": payment.coin,
                        "block_date": block_date,
                        "payment": payment,
                    }
                    model.objects.create(**transaction)
                except IntegrityError:
                    continue
        return Response(status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="transfer-transactions",
        serializer_class=EmptySerializer,
    )
    def transfer_transactions(self, request: Request) -> Response:
        _ = request
        del request

        payments = Payment.objects.all().order_by('-created_at')
        for payment in payments:
            try:
                payment.transfer()
            except InsufficientNativeCoin:
                pass
        return Response(status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="loan-transactions",
        serializer_class=EmptySerializer,
    )
    def loan_transactions(self, request: Request) -> Response:
        _ = request
        del request

        payments = Payment.objects.all().order_by('-created_at')
        for payment in payments:
            try:
                payment.loan()
            except InvalidCoin:
                pass
        return Response(status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="repay-transactions",
        serializer_class=EmptySerializer,
    )
    def repay_transactions(self, request: Request) -> Response:
        _ = request
        del request

        payments = Payment.objects.all().order_by('-created_at')
        for payment in payments:
            try:
                payment.repay()
            except InvalidCoin:
                pass
        return Response(status=HTTP_200_OK)


class DepositViewSet(ModelViewSet):
    queryset = Deposit.objects.all()
    serializer_class = DepositSerializer


class TransferViewSet(ModelViewSet):
    queryset = Transfer.objects.all()
    serializer_class = TransferSerializer


class LoanViewSet(ModelViewSet):
    queryset = Loan.objects.all()
    serializer_class = LoanSerializer


class RepayViewSet(ModelViewSet):
    queryset = Repay.objects.all()
    serializer_class = RepaySerializer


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
        network: Network = validated_data["network"]
        if not FAKE_WALLET:
            try:
                # TODO: Replace this with a suitable adapter
                resp = requests.get(f'http://{network.code}-api/wallet/')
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

        amount: int = order.amount
        order_crypto = (amount * 10 ** coin.decimals) // coin.price

        payment = Payment(
            order=order,
            network=network,
            coin=coin,
            order_crypto=order_crypto,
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
    throttle_scope = 'self'
    queryset = Order.objects.all()
    serializer_class = SelfOrderSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "payment__coin__code": ["exact"],
        "reference": ["exact"],
        "status": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    @action(
        methods=["get"],
        detail=False,
        url_path="export"
    )
    def export(self, request: Request) -> HttpResponse:
        # TODO: maybe renderer classes
        # TODO: Check filterset
        serializer = SelfOrderSerializer(self.get_queryset(), many=True)
        data: list = serializer.data

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="export.csv"'

        if not data:
            return response

        writer = csv.DictWriter(response, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)

        return response


class SelfExchangeViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = 'self'
    queryset = Exchange.objects.all()
    serializer_class = SelfExchangeSerializer

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    @action(
        methods=["post"],
        detail=False,
        url_path="save-shop-exchange"
    )
    def save_shop_exchange(self, request: Request) -> Response:
        serializer = SelfExchangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(
            klass=Shop,
            pk=validated_data['shop'].pk,
            owner=self.request.user.pk,
        )

        obj, created = Exchange.objects.get_or_create(
            shop=shop,
            network=validated_data['network'],
            coin=validated_data['coin'],
        )
        obj.percentage = validated_data['percentage']
        obj.save()
        return Response(serializer.data)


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

        orders_total_worth = countable_orders.aggregate(Sum("amount"))[
            "amount__sum"
        ]

        orders_grouped_by = countable_orders \
            .values("payment__network") \
            .annotate(
                network_total=Sum("amount") / (10 ** PRICE_DECIMALS),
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
        # TODO: need refactor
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
        _ = request
        del request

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
        _ = request
        del request

        # orders
        start = timezone.now() - timedelta(days=30)
        countable_orders = Order.objects.filter(
            shop=pk,
            status=Order.Status.COMPLETED,
            created_at__gt=start,
        )
        orders_total_worth = countable_orders.aggregate(Sum("amount"))[
            "amount__sum"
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

        amount = int(validated_data["amount"] * 10 ** PRICE_DECIMALS)

        order = Order.objects.create(
            shop=shop,
            amount=amount,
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
            # TODO: Improve this logic
            shops = request.user.shops  # noqa
            shops.get(id=shop.id)
        except ObjectDoesNotExist:
            raise ValidationError(
                message=f"{shop.name} shop does not belong to you"
            )

        # calculate expected_crypto
        input_fiat_amount = serializer.validated_data["fiat_amount"]
        serializer.validated_data["fiat_amount"] *= 10 ** PRICE_DECIMALS
        expected_amount = (
            serializer.validated_data["fiat_amount"] /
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
