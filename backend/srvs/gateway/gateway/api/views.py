import csv
import datetime
from collections import OrderedDict
from datetime import timedelta

# TODO: Replace Django exceptions with DRF ones
from django.core.exceptions import ObjectDoesNotExist, ValidationError
from django.core.management import call_command
from django.db.models import (
    Q,
    QuerySet,
    Sum,
)
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.mixins import (
    CreateModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
    UpdateModelMixin,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.settings import api_settings
from rest_framework.status import (
    HTTP_200_OK,
    HTTP_201_CREATED,
    HTTP_403_FORBIDDEN,
)
from rest_framework.viewsets import (
    GenericViewSet,
    ModelViewSet,
    ReadOnlyModelViewSet,
)

from backend.libs.coinmarketcap import CoinMarketCapAdapter
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.srvs.gateway.gateway.api.authentication import (
    TestEnvironmentAuthentication,
)
from backend.srvs.gateway.gateway.api.exceptions import (
    DeactivateDefaultShopException,
    DisabledCoin,
    Duplicate,
    EmptyWebhook,
    GenerateInvoiceForDeactivatedShop,
    ServiceUnavailable,
)
from backend.srvs.gateway.gateway.api.models import (
    Block,
    Coin,
    Currency,
    Invoice,
    Network,
    Payment,
    ReferralLink,
    Session,
    Shop,
    ShopCurrency,
    Transaction,
    User,
    UserTransaction,
    Withdrawal,
)
from backend.srvs.gateway.gateway.api.permissions import (
    AllowedIpList,
    CustomDjangoModelPermission,
    WithPasswordPermission,
)
from backend.srvs.gateway.gateway.api.serializers import (
    BaseInvoiceSerializer,
    BlockSerializer,
    CoinSerializer,
    CurrencySerializer,
    EmptySerializer,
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
    PublicShopSerializer,
    SelfAffiliateIncomeFilterSerializer,
    SelfAffiliateIncomeSerializer,
    SelfAffiliateReferralFilterSerializer,
    SelfAffiliateReferralSerializer,
    SelfAffiliateStatsSerializer,
    SelfInvoiceSerializer,
    SelfPaymentSerializer,
    SelfReferralLinkCreateSerializer,
    SelfReferralLinkSerializer,
    SelfShopBalanceSerializer,
    SelfShopChangeStateSerializer,
    SelfShopCurrencySerializer,
    SelfShopGenerateInvoiceSerializer,
    SelfShopPerDayDateFilterSerializer,
    SelfShopPerMonthDateFilterSerializer,
    SelfShopSerializer,
    SelfShopTotalInvoicesCurrencyOutputSerializer,
    SelfShopTotalInvoicesDigestSerializer,
    SelfShopTotalInvoicesPerDayOutputSerializer,
    SelfShopWithPasswordSerializer,
    SelfTempInvoiceSerializer,
    SelfUpdateUserSerializer,
    SelfUserSerializer,
    SelfWithdrawalSerializer,
    SessionSerializer,
    TransactionSerializer,
    UserSerializer,
    ValidateWithdrawalSerializer,
    WithdrawalSerializer,
)
from backend.srvs.gateway.gateway.api.settings import (
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
    DISABLE_WITHDRAW,
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE,
)
from backend.srvs.gateway.gateway.settings import DEBUG

# region helpers
# TODO: replace these with microservices clients
withdraw_queue = RabbitAdapter(
    url=RABBIT_URL,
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


class PaymentViewSet(ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = {
        "address": ["exact"],
        "currency__network__native_coin__code": ["exact"],
        "created_at": ["gt"],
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
    serializer_class = BlockSerializer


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
        serializer.context["invoice"] = invoice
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
    serializer_class = PublicShopSerializer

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


class PublicDataViewSet(GenericViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TestEnvironmentAuthentication]

    @action(methods=["post"], detail=False, url_path="flush")
    def flush(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("flush", interactive=False)
        return JsonResponse(
            data={"message": "All database's tables have been flushed."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="load-currencies")
    def load_currencies(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("loaddata", "currency_data")
        return JsonResponse(
            data={"message": "Currencies data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="load-users")
    def load_users(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("loaddata", "users_data")
        return JsonResponse(
            data={"message": "User data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="load-transactions")
    def load_transactions(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("loaddata", "transactions_data")
        return JsonResponse(
            data={"message": "Transactions data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="reset")
    def reset(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("flush", interactive=False)
        call_command("loaddata", "currency_data")
        call_command("loaddata", "users_data")
        call_command("loaddata", "transactions_data")
        return JsonResponse(
            data={"message": "Database have been reset."},
            status=200,
        )


# endregion


# region Selves

class SelfUserViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = UserSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return User.objects.filter(id=user.id).all()

    def list(self, request: Request, *args, **kwargs) -> Response:
        serializer = SelfUserSerializer(self.get_queryset(), many=True)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfUpdateUserSerializer,
        url_path="update-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
    )
    def update_with_password(self, request: Request) -> Response:
        serializer = SelfUpdateUserSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(user_id=request.user.id)
        result_serializer = UserSerializer(instance)
        return Response(result_serializer.data, status=status.HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="generate-token",
    )
    def generate_token(self, request) -> JsonResponse:
        Token.objects.filter(user_id=request.user.pk).delete()
        token = Token.objects.create(user_id=request.user.pk)

        return JsonResponse({"token": token.key})


class SelfAffiliationViewSet(GenericViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    queryset = UserTransaction.objects.all()
    pagination_class = api_settings.DEFAULT_PAGINATION_CLASS

    @action(
        methods=["get"],
        detail=False,
        serializer_class=SelfAffiliateStatsSerializer,
        url_path="stats",
    )
    def stats(self, request: Request) -> Response:
        user: User = User.objects.get(id=request.user.id)
        total, referral_count = user.affiliate_total()
        withdrawals = user.affiliate_withdrew()
        expected = user.affiliate_expected()

        referral_link = user.referral_links.first()

        result_serializer = SelfAffiliateStatsSerializer(
            {
                "total": total,
                "balance": total - withdrawals,
                "expected": expected,
                "referral_count": referral_count,
                "referral_link": referral_link,
            },
        )
        return Response(result_serializer.data)

    @action(
        methods=["get"],
        detail=False,
        serializer_class=SelfAffiliateIncomeSerializer,
        url_path="incomes",
    )
    def incomes(self, request: Request) -> Response:
        query_params_serializer: SelfAffiliateIncomeFilterSerializer = SelfAffiliateIncomeFilterSerializer(
            data=request.query_params,
        )
        query_params_serializer.is_valid(raise_exception=True)

        user: User = User.objects.get(id=request.user.id)
        txs = user.affiliate_incomes(
            reference=query_params_serializer.validated_data["reference"],
            amount=query_params_serializer.validated_data["amount"],
            email=query_params_serializer.validated_data["email"],
            since=query_params_serializer.validated_data["since"],
            until=query_params_serializer.validated_data["until"],
        )

        txs = self.paginate_queryset(txs)

        return Response(SelfAffiliateIncomeSerializer(txs, many=True).data)

    @action(
        methods=["get"],
        detail=False,
        serializer_class=SelfAffiliateReferralSerializer,
        url_path="referrals",
    )
    def referrals(self, request: Request) -> Response:
        query_params_serializer: SelfAffiliateReferralFilterSerializer = SelfAffiliateReferralFilterSerializer(
            data=request.query_params,
        )
        query_params_serializer.is_valid(raise_exception=True)

        user: User = User.objects.get(id=request.user.id)
        referrals = user.affiliate_referrals(
            level=query_params_serializer.validated_data["level"],
            email=query_params_serializer.validated_data["email"],
        )

        referrals = self.paginate_queryset(referrals)

        return Response(SelfAffiliateReferralSerializer(referrals, many=True).data)


class SelfSessionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SessionSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return Session.objects.filter(user=user.id).all()


class SelfReferralLinkViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SelfReferralLinkSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return ReferralLink.objects.filter(owner=user.id).all()

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfReferralLinkCreateSerializer,
        url_path="generate",
    )
    def generate(self, request: Request) -> Response:
        serializer = self.serializer_class(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()
        return Response(SelfReferralLinkSerializer(instance).data)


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
        "payment__fixed_rate": ["exact"],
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


class SelfPaymentViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    queryset = Payment.objects.all()
    serializer_class = SelfPaymentSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "invoice__shop": ["exact"],
        "currency__coin__code": ["exact"],
        "address": ["exact"],
        "invoice__status": ["exact"],
        "currency": ["exact"],
        "created_at": ["gt", "lt"],
        "invoice__reference": ["exact"],
        "transactions__transaction_hash": ["exact"],
        "fixed_rate": ["exact"],
        "fee_paid_by_user": ["exact"],
        "commission_paid_by_user": ["exact"],
        "invoice__order_id": ["exact"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(invoice__shop__owner=self.request.user.pk)


class SelfShopViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    UpdateModelMixin,  # TODO this should be removed asap
    GenericViewSet,
):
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
        return Shop.objects.filter(owner=user.id).all()

    @action(
        methods=["get"],
        detail=True,
        url_path="total-invoices-per-day",
    )
    def total_invoices_per_day(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk)

        # Deserialize the input data
        serializer = SelfShopPerDayDateFilterSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        received_amounts = shop.get_total_invoices_per_interval(
            since=serializer.validated_data["since"],
            until=serializer.validated_data["until"],
        )
        result_serializer = SelfShopTotalInvoicesPerDayOutputSerializer(received_amounts, many=True)
        result = result_serializer.data

        for item in result:
            item["date"] = datetime.datetime.strptime(item["date"], "%Y-%m-%dT%H:%M:%SZ").date()

        date_range = []
        current_date = serializer.validated_data["since"]

        while current_date <= serializer.validated_data["until"]:
            items = list(filter(lambda x: x["date"] == current_date, result))

            if len(items) > 0:
                date_range.append(items[0])
            else:
                ordered_dict = OrderedDict()
                ordered_dict["date"] = current_date
                ordered_dict["sum"] = 0
                date_range.append(ordered_dict)

            current_date += timedelta(days=1)

        return Response(date_range)

    @action(
        methods=["get"],
        detail=True,
        url_path="total-invoices-per-month",
    )
    def total_invoices_per_month(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk)

        # Deserialize the input data
        serializer = SelfShopPerMonthDateFilterSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        received_amounts = shop.get_total_invoices_per_interval(
            since=serializer.validated_data["since"],
            until=serializer.validated_data["until"],
            interval="month",
        )
        result_serializer = SelfShopTotalInvoicesPerDayOutputSerializer(received_amounts, many=True)
        result = result_serializer.data

        for item in result:
            item["date"] = datetime.datetime.strptime(item["date"], "%Y-%m-%dT%H:%M:%SZ").date()

        date_range = []

        if len(result):
            current_date = min(serializer.validated_data["since"], result[0]["date"])
        else:
            current_date = serializer.validated_data["since"]
        current_date = current_date.replace(day=1)

        while current_date <= serializer.validated_data["until"]:
            items = list(filter(lambda x: x["date"] == current_date, result))

            if len(items) > 0:
                date_range.append(items[0])
            else:
                ordered_dict = OrderedDict()
                ordered_dict["date"] = current_date
                ordered_dict["sum"] = 0
                date_range.append(ordered_dict)

            current_date = (current_date + timedelta(days=31)).replace(day=1)

        return Response(date_range)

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
        serializer = SelfShopPerDayDateFilterSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        received_amounts = shop.get_total_invoices_currency(
            since=serializer.validated_data["since"],
            until=serializer.validated_data["until"],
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
        methods=["post"],
        detail=False,
        serializer_class=SelfShopWithPasswordSerializer,
        url_path="create-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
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
        permission_classes=[IsAuthenticated, WithPasswordPermission],
    )
    def update_with_password(self, request: Request, pk=None) -> Response:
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
        serializer = SelfShopGenerateInvoiceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(Shop, pk=pk)
        if not shop.webhook_url:
            raise EmptyWebhook

        if not shop.active:
            raise GenerateInvoiceForDeactivatedShop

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
        shop_currencies: QuerySet = shop.shopcurrency_set
        shop_currencies = shop_currencies.order_by("currency__name")
        result_serializer = SelfShopCurrencySerializer(shop_currencies, many=True)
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
        transaction = invoice.payment.manual_transfer(validated_data["tx_hash"])
        if transaction:
            response_serializer = TransactionSerializer(instance=transaction)
            return Response(data=response_serializer.data)
        return Response(status=status.HTTP_404_NOT_FOUND)

# endregion
