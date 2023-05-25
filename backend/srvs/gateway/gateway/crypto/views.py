import csv
import datetime
from datetime import timedelta

# TODO: Replace Django exceptions with DRF ones
from django.core.exceptions import ObjectDoesNotExist, ValidationError
from django.db.models import F, FloatField, Q, QuerySet, Sum
from django.db.models.functions import (
    Cast,
)
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.mixins import (
    CreateModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.status import (
    HTTP_200_OK,
    HTTP_201_CREATED,
)
from rest_framework.viewsets import (
    GenericViewSet,
    ModelViewSet,
    ReadOnlyModelViewSet,
)

from backend.clients.blockchain import BlockchainClient
from backend.libs.coinmarketcap import CoinMarketCapAdapter
from backend.libs.rabbit import (
    RabbitAdapter,
    RabbitConnection,
)
from backend.srvs.gateway.gateway.crypto.exceptions import (
    DeactivateDefaultShopException,
    DisabledCoin,
    Duplicate,
    EmptyWebhook,
    ServiceUnavailable,
)
from backend.srvs.gateway.gateway.crypto.models import (
    Block,
    Coin,
    Currency,
    Exchange,
    Invoice,
    Network,
    Payment,
    Shop,
    ShopCurrency,
    Transaction,
    Withdrawal,
)
from backend.srvs.gateway.gateway.crypto.permissions import (
    AllowedIpList,
    CustomDjangoModelPermission,
)
from backend.srvs.gateway.gateway.crypto.serializers import (
    BaseInvoiceSerializer,
    BlockSerialiser,
    CoinSerializer,
    CurrencySerializer,
    EmptySerializer,
    ExchangeSerializer,
    InvoiceSerializer,
    NetworkSerializer,
    PaymentSerializer,
    ProviderInvoiceSerializer,
    ProviderManualTransferPayment,
    PublicCoinSerializer,
    PublicCurrencySerializer,
    PublicInvoiceGeneratePaymentSerializer,
    PublicInvoiceSerializer,
    PublicPaymentSerializer,
    PublicShopCurrencySerializer,
    SelfExchangeSerializer,
    SelfInvoiceSerializer,
    SelfShopBalanceSerializer,
    SelfShopChangeStateSerializer,
    SelfShopCurrencySerializer,
    SelfShopDateFilterSerializer,
    SelfShopGenerateInvoiceSerializer,
    SelfShopMonthlyAverageSerializer,
    SelfShopNetworkPercentageSerializer,
    SelfShopSerializer,
    SelfShopTotalInvoicesCurrencyOutputSerializer,
    SelfShopTotalInvoicesDigestSerializer,
    SelfShopTotalInvoicesPerDayOutputSerializer,
    SelfShopWithPasswordSerializer,
    SelfTempInvoiceSerializer,
    SelfWithdrawalSerializer,
    TransactionSerializer,
    ValidateWithdrawalSerializer,
    WithdrawalSerializer,
)
from backend.srvs.gateway.gateway.crypto.settings import (
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
    DISABLE_WITHDRAW,
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE,
)

# region helpers
# TODO: replace these with microservices clients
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

    # invoices
    invoices: list[Invoice] = Invoice.objects.prefetch_related("payment").filter(
        shop=shop_id,
    )
    invoices_total_worth = 0
    for invoice in invoices:
        if not hasattr(invoice, "payment"):
            continue

        payment: Payment = invoice.payment
        rate = payment.rate
        fee_crypto = payment.fee
        received_crypto = payment.received_amount
        if received_crypto > 0:
            invoices_total_worth += (
                                        (received_crypto - fee_crypto) / 10 ** payment.currency.coin.decimals
                                    ) / rate

    invoices_total_worth_int: int
    if invoices_total_worth is None:
        invoices_total_worth_int = 0
    else:
        invoices_total_worth_int = invoices_total_worth

    # withdrawals
    countable_withdrawals = Withdrawal.objects.filter(
        ~Q(status=Invoice.Status.EXPIRED) and Q(shop=shop_id),
    )
    withdrawals_total_worth = countable_withdrawals.aggregate(Sum("fiat_amount"))[
        "fiat_amount__sum"
    ]

    withdrawals_total_worth_int: int
    if withdrawals_total_worth is None:
        withdrawals_total_worth_int = 0
    else:
        withdrawals_total_worth /= 10 ** PRICE_DECIMALS
        withdrawals_total_worth_int = withdrawals_total_worth

    balance = invoices_total_worth_int - withdrawals_total_worth_int
    return balance


# endregion


# region Core

class NetworkViewSet(ModelViewSet):
    queryset = Network.objects.all()
    serializer_class = NetworkSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["name"]


class CoinViewSet(ModelViewSet):
    queryset = Coin.objects.all()
    serializer_class = CoinSerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-prices",
    )
    def update_prices(self, request: Request) -> Response:
        _ = request
        del request

        coins = Coin.objects.all()
        for coin in coins:
            if not Currency.objects.filter(coin=coin, disable=False).exists():
                continue
            price: int = coin_market_cap.get_currency_price(coin.code)
            coin.price = price
            coin.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


class InvoiceViewSet(ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-expired-statuses",
    )
    def update_expired_statuses(self, request: Request) -> Response:
        _ = request
        del request

        Invoice.objects.update_expired_statuses()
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
            invoice = payment.invoice
            invoice.update_status()

        return Response(status=status.HTTP_204_NO_CONTENT)


class CurrencyViewSet(ModelViewSet):
    queryset = Currency.objects.all()
    serializer_class = CurrencySerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-fees",
    )
    def update_fees(self, request: Request) -> Response:
        _ = request
        del request

        currencies = Currency.objects.filter(
            disable=False,
        )
        for currency in currencies:
            blockchain = currency.blockchain_client
            fee_amount = blockchain.get_fee(currency.name.upper())
            currency.fee = fee_amount
            currency.save()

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
        "currency__network__native_coin__code": ["exact"],
        "created_at": ["gt"],
        "received_amount": ["exact"],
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


class TransactionViewSet(ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer


class WithdrawalViewSet(ModelViewSet):
    queryset = Withdrawal.objects.all()
    serializer_class = WithdrawalSerializer

    @action(
        detail=True,
        serializer_class=ValidateWithdrawalSerializer,
        url_path="validate",
        methods=["post"],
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

        serializer = ValidateWithdrawalSerializer(instance=instance, data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_200_OK)


class BlockViewSet(ModelViewSet):
    queryset = Block.objects.all()
    serializer_class = BlockSerialiser


# endregion


# region public


class PublicCoinViewSet(ReadOnlyModelViewSet):
    throttle_scope = "public"
    queryset = Coin.objects.all()
    serializer_class = PublicCoinSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at"]


class PublicInvoiceViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = Invoice.objects.all()
    serializer_class = PublicInvoiceSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicInvoiceGeneratePaymentSerializer,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        invoice = get_object_or_404(Invoice, pk=pk)

        serializer = PublicInvoiceGeneratePaymentSerializer(data=request.data)
        serializer.initial_data["invoice"] = invoice
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        if hasattr(invoice, "payment"):
            raise Duplicate("duplicate payment, please create another invoice")

        if validated_data["currency"].disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )

        currency = validated_data["currency"]
        wallet = Payment.get_wallet(currency=currency)

        payment = Payment(
            invoice=invoice,
            currency=currency,
            private_key=wallet["private_key"],
            address=wallet["address"],
        )
        payment.save()

        serializer = PublicPaymentSerializer(instance=payment)
        return Response(serializer.data)


class PublicShopViewSet(GenericViewSet):
    throttle_scope = "public"
    queryset = Shop.objects.all()

    @action(
        methods=["get"],
        detail=True,
        url_path="currencies",
    )
    def get_currencies(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop = get_object_or_404(Shop, pk=pk)
        result_serializer = PublicShopCurrencySerializer(
            shop.shopcurrency_set.filter(active=True),
            many=True,
        )
        return Response(result_serializer.data)


class PublicPaymentViewSet(ReadOnlyModelViewSet):
    throttle_scope = "public"
    queryset = Payment.objects.all()
    serializer_class = PublicPaymentSerializer


class PublicCurrencyViewSet(ReadOnlyModelViewSet):
    queryset = Currency.objects.all()
    serializer_class = PublicCurrencySerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = {
        "disable": ["exact"],
    }


# endregion


# region Selves


class SelfInvoiceViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    queryset = Invoice.objects.all()
    serializer_class = SelfInvoiceSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "payment__currency__coin__code": ["exact"],
        "payment__address": ["exact"],
        "status": ["exact"],
        "payment__currency": ["exact"],
        "created_at": ["gt", "lt"],
        "reference": ["exact"],
        "payment__transactions__transaction_hash": ["exact"],
        "fixed_rate": ["exact"],
        "payment__fee_paid_by_user": ["exact"],
        "payment__commission_paid_by_user": ["exact"],
        "order_id": ["exact"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    @action(methods=["get"], detail=False, url_path="export")
    def export(self, request: Request) -> HttpResponse:
        _ = request
        del request

        # TODO: maybe renderer classes
        invoices = self.filter_queryset(self.get_queryset())
        serializer = SelfInvoiceSerializer(invoices, many=True)
        data = serializer.data

        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="export.csv"'

        if not data:
            return response

        writer = csv.DictWriter(response, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)

        return response


class SelfTempInvoiceViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    queryset = Invoice.objects.all()
    serializer_class = SelfTempInvoiceSerializer

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)


class SelfExchangeViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    queryset = Exchange.objects.all()
    serializer_class = SelfExchangeSerializer

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    @action(methods=["post"], detail=False, url_path="save-shop-exchange")
    def save_shop_exchange(self, request: Request) -> Response:
        serializer = SelfExchangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(
            klass=Shop,
            pk=validated_data["shop"].pk,
            owner=self.request.user.pk,
        )

        obj, created = Exchange.objects.get_or_create(
            shop=shop,
            network=validated_data["network"],
            currency=validated_data["currency"],
        )
        obj.percentage = validated_data["percentage"]
        obj.save()
        return Response(serializer.data)


class SelfShopViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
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
        methods=["get"],
        detail=True,
        url_path="total-invoices-per-day",
    )
    def total_invoices_per_day(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk)

        # Deserialize the input data
        serializer = SelfShopDateFilterSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        received_amounts = shop.get_total_invoices_per_day(
            serializer.validated_data["since"],
            serializer.validated_data["until"],
        )
        result_serializer = SelfShopTotalInvoicesPerDayOutputSerializer(received_amounts, many=True)
        return Response(result_serializer.data)

    @action(
        methods=["get"],
        detail=True,
        url_path="total-invoices-summary",
    )
    def total_invoices_summary(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(Shop, pk=pk)
        summary = shop.get_total_invoices_summary()
        result_serializer = SelfShopTotalInvoicesDigestSerializer(summary)
        return Response(result_serializer.data)

    @action(
        methods=["get"],
        detail=True,
        url_path="total-invoices-currency",
    )
    def total_invoices_currency(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk)

        # Deserialize the input data
        serializer = SelfShopDateFilterSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        received_amounts = shop.get_total_invoices_currency(
            serializer.validated_data["since"],
            serializer.validated_data["until"],
        )
        result_serializer = SelfShopTotalInvoicesCurrencyOutputSerializer(received_amounts, many=True)
        return Response(result_serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopChangeStateSerializer,
        url_path="change-state",
    )
    def change_state(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk)
        if shop.default:
            raise DeactivateDefaultShopException
        serializer = SelfShopChangeStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        shop.active = validated_data["active"]
        shop.save()
        return Response(data=validated_data)

    @action(
        detail=True,
        serializer_class=SelfShopNetworkPercentageSerializer,
        url_path="network-percentage",
    )
    def network_percentage(self, request: Request, pk=None) -> Response:
        shop = get_object_or_404(Shop, pk=pk)
        invoices = Invoice.objects.filter(shop=shop)

        countable_invoices = invoices.prefetch_related("payment").filter(
            payment__received_amount__gt=0,
        )

        if "created_at__gt" in request.query_params:
            countable_invoices = countable_invoices.filter(
                created_at__gt=request.query_params["created_at__gt"],
            )
        if "created_at__lt" in request.query_params:
            countable_invoices = countable_invoices.filter(
                created_at__lt=request.query_params["created_at__lt"],
            )

        invoices_total_worth = countable_invoices.aggregate(
            amount__sum=Sum(
                (
                    (F("payment__received_amount") - F("payment__fee"))
                    / 10 ** F("payment__currency__coin__decimals")
                )
                / F("payment__rate"),
            ),
        )["amount__sum"]

        invoices_grouped_by = countable_invoices.values(
            "payment__currency__network",
        ).annotate(
            network_total=Sum(
                (
                    (F("payment__received_amount") - F("payment__fee"))
                    / 10 ** F("payment__currency__coin__decimals")
                )
                / F("payment__rate"),
            ),
            network_name=F("payment__currency__network__name"),
            currency_code=F("payment__currency__coin__code"),
        )

        invoices_grouped_by_extended = invoices_grouped_by.annotate(
            network_total_int=Cast("network_total", output_field=FloatField()),
        )

        invoices_grouped_by_extended = invoices_grouped_by_extended.order_by(
            "-network_total",
        )

        results: list = []
        if invoices_total_worth:
            results = invoices_grouped_by_extended.annotate(
                percent=(
                    (
                        F("network_total_int")
                        / float(invoices_total_worth)
                    )
                    * float(100)
                ),
            )

        serializer = SelfShopNetworkPercentageSerializer(results, many=True)

        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfShopWithPasswordSerializer,
        url_path="create-with-password",
    )
    def create_with_password(self, request: Request) -> Response:
        serializer = SelfShopWithPasswordSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopWithPasswordSerializer,
        url_path="update-with-password",
    )
    def update_with_password(
        self,
        request: Request,
        pk=None,
    ) -> Response:
        instance: Shop = get_object_or_404(Shop, pk=pk)
        serializer = SelfShopWithPasswordSerializer(
            instance=instance,
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data, status=HTTP_200_OK)

    @action(
        detail=True,
        serializer_class=SelfShopBalanceSerializer,
        url_path="balance",
    )
    def balance(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(Shop, id=pk)
        serializer = SelfShopBalanceSerializer(shop.balances, many=True)
        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=SelfShopMonthlyAverageSerializer,
        url_path="monthly-average",
    )
    def monthly_average(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        # invoices
        start = timezone.now() - timedelta(days=30)
        countable_invoices = Invoice.objects.filter(
            shop=pk,
            payment__received_amount__gt=0,
            created_at__gt=start,
        )
        invoices_total_worth = countable_invoices.aggregate(
            amount__sum=Sum(
                (
                    (F("payment__received_amount") - F("payment__fee"))
                    / 10 ** F("payment__currency__coin__decimals")
                )
                / F("payment__rate"),
            ),
        )["amount__sum"]

        invoices_total_worth_int: int
        if invoices_total_worth is None:
            invoices_total_worth_int = 0
        else:
            invoices_total_worth_int = invoices_total_worth

        result = {"average": float(invoices_total_worth_int / 30)}

        serializer = SelfShopMonthlyAverageSerializer(result, many=False)

        return Response(serializer.data)

    @action(
        methods=["get"],
        detail=True,
        serializer_class=SelfShopSerializer,
        url_path="default",
    )
    def default(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk)

        # set all shops to not default
        Shop.objects.filter(owner=request.user).update(default=False)

        # set selected shop to default
        shop.default = True
        shop.active = True
        shop.save()

        serializer = SelfShopSerializer(shop, many=False)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopGenerateInvoiceSerializer,
        url_path="generate-invoice",
    )
    def generate_invoice(self, request: Request, pk=None) -> Response:
        # TODO check for shop activation
        #  deactivated shops must not be able to generate invoice

        serializer = SelfShopGenerateInvoiceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(Shop, pk=pk)
        if not shop.webhook_url:
            raise EmptyWebhook

        currency: Currency = get_object_or_404(
            Currency,
            name=validated_data["currency"],
        )

        amount = int(validated_data["amount"] * 10 ** currency.coin.decimals)

        invoice = Invoice.objects.create(
            shop=shop,
            amount=amount,
            currency=currency,
            method=Invoice.Method.ONLINE,
            description=validated_data["description"],
            order_id=validated_data["order_id"],
            fixed_rate=validated_data["fixed_rate"],
            fee_paid_by_user=validated_data.get("fee_paid_by_user"),
            commission_paid_by_user=validated_data.get("commission_paid_by_user"),
        )

        serializer = BaseInvoiceSerializer(invoice)
        return Response(serializer.data)

    @action(
        methods=["get"],
        detail=True,
        serializer_class=SelfShopCurrencySerializer,
        url_path="currencies",
    )
    def get_currencies(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop = get_object_or_404(Shop, pk=pk)
        result_serializer = SelfShopCurrencySerializer(shop.shopcurrency_set, many=True)
        return Response(result_serializer.data)

    @get_currencies.mapping.patch
    def update_currency(self, request: Request, pk=None) -> Response:
        _ = pk
        del pk

        serializer = SelfShopCurrencySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop_currency = get_object_or_404(ShopCurrency, pk=validated_data["id"])
        serializer.update(shop_currency, validated_data)

        return Response(validated_data)


class SelfWithdrawalViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    CreateModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    queryset = Withdrawal.objects.all()
    serializer_class = SelfWithdrawalSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop__name": ["exact"],
        "shop": ["exact"],
        "network": ["exact"],
        "network__name": ["exact"],
        "currency": ["exact"],
        "currency__name": ["exact"],
        "created_at": ["gt", "lt"],
        "external_reference": ["exact"],
        "status": ["exact"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(shop__owner=self.request.user.pk)

    def create(self, request, *args, **kwargs):
        if DISABLE_WITHDRAW:
            raise ServiceUnavailable

        serializer = SelfWithdrawalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        shop = serializer.validated_data["shop"]
        currency = serializer.validated_data["currency"]
        network = serializer.validated_data["network"]

        # check network validation
        try:
            currency.networks.get(id=network.id)
        except ObjectDoesNotExist:
            raise ValidationError(
                message=f"{network.name} network is not valid for selected currency",
            )

        # check shop validation
        try:
            # TODO: Improve this logic
            shops = request.user.shops
            shops.get(id=shop.id)
        except ObjectDoesNotExist:
            raise ValidationError(message=f"{shop.name} shop does not belong to you")

        # calculate expected_crypto
        input_fiat_amount = serializer.validated_data["fiat_amount"]
        serializer.validated_data["fiat_amount"] *= 10 ** PRICE_DECIMALS
        expected_amount = (
            serializer.validated_data["fiat_amount"]
            / currency.coin.price
            * 10 ** currency.decimals
        )
        serializer.validated_data["expected_crypto"] = expected_amount

        # check withdraw validation wrt balance
        # TODO: change this for support multiple balance
        balance = calculate_total_transactions_income(shop_id=shop.id)
        if input_fiat_amount > balance:
            raise ValidationError("Withdraw value cannot be more than balance")

        serializer.validated_data["expected_crypto"] = expected_amount
        withdrawal = serializer.save()

        real_expected_amount = expected_amount / 10 ** currency.decimals
        # add to queue to be processed by binance
        withdraw_queue.publish(
            {
                "withdrawal_id": str(withdrawal.id),
                "currency": currency.name,
                "network": network.name,
                "amount": round(real_expected_amount, currency.decimals),
                "address": serializer.validated_data["address"],
            },
        )

        return Response(serializer.data)


# endregion


# region Provider


class ProviderInvoiceViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "provider"
    queryset = Invoice.objects.all()
    serializer_class = ProviderInvoiceSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "payment__currency__coin__code": ["exact"],
        "payment__address": ["exact"],
        "status": ["exact"],
        "payment__currency": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["get"],
        detail=True,
        url_path="private-key",
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
    )
    def private_key(self, request: Request, pk) -> Response:
        _ = request
        del request

        invoice: Invoice = self.get_queryset().get(pk=pk)
        return Response(
            data={
                "private_key": invoice.payment.private_key,
            },
        )

    @action(
        methods=["post"],
        detail=True,
        url_path="manual-transfer",
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        serializer_class=ProviderManualTransferPayment,
    )
    def manual_transfer(self, request: Request, pk) -> Response:
        serializer = ProviderManualTransferPayment(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        invoice: Invoice = self.get_queryset().get(pk=pk)

        blockchain: BlockchainClient = invoice.payment.blockchain_client
        txs_info = blockchain.get_transaction(validated_data["tx_hash"])

        currency = Currency.objects.get(name=txs_info[0]["currency"])
        for tx in txs_info:
            if tx["receiver"] == currency.network.hot_wallet:
                block_date = str(datetime.datetime.fromtimestamp(tx["time"]))

                transaction = Transaction()

                transaction.transaction_hash = tx["hash"]
                transaction.amount = tx["amount"]
                transaction.receiver = tx["receiver"]
                transaction.sender = tx["sender"]
                transaction.type = Transaction.Type.MANUAL_TRANSFER
                transaction.currency = currency
                transaction.payment = invoice.payment
                transaction.block_date = block_date

                transaction.save()

                invoice.method = Invoice.Method.MANUAL
                invoice.status = Invoice.Status.RESOLVED
                invoice.save()

                invoice.payment.method = Payment.Method.MANUAL
                invoice.payment.save()

                response_serializer = TransactionSerializer(instance=transaction)
                return Response(data=response_serializer.data)

        return Response(status=status.HTTP_404_NOT_FOUND)

# endregion
