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
    InsufficientNativeCurrency,
    InvalidCurrency,
)
from backend.srvs.gateway.gateway.crypto.models import (
    Currency,
    Network,
    Invoice,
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
    CurrencySerializer,
    NetworkSerializer,
    InvoiceSerializer,
    WithdrawalSerializer,
    ValidateWithdrawalSerializer,
    ShopSerializer,
    PaymentSerializer,
    DepositSerializer,
    PublicCurrencySerializer,
    PublicInvoiceSerializer,
    PublicPaymentSerializer,
    PublicInvoiceGeneratePaymentSerializer,
    SelfShopGenerateInvoiceSerializer,
    SelfShopNetworkPercentageSerializer,
    SelfShopMonthlyAverageSerializer,
    SelfShopSerializer,
    SelfShopCreateWithPasswordSerializer,
    SelfShopUpdateWithPasswordSerializer,
    SelfShopBalanceSerializer,
    SelfWithdrawalSerializer,
    PublicFeeSerializer,
    SelfInvoiceSerializer,
    BaseInvoiceSerializer,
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

    # invoices
    invoices: list[Invoice] = Invoice.objects.prefetch_related("payment").filter(
        shop=shop_id,
    )
    invoices_total_worth = 0
    for invoice in invoices:
        if not hasattr(invoice, 'payment'):
            continue
        payment: Payment = invoice.payment
        rate = payment.rate
        fee_crypto = payment.fee_crypto
        received_crypto = payment.received_crypto
        if received_crypto > 0:
            invoices_total_worth += (
                (
                    (received_crypto - fee_crypto) /
                    10 ** payment.currency.decimals
                ) * rate
            )

    invoices_total_worth_int: int
    if invoices_total_worth is None:
        invoices_total_worth_int = 0
    else:
        invoices_total_worth /= (10 ** PRICE_DECIMALS)
        invoices_total_worth_int = invoices_total_worth

    # withdrawals
    countable_withdrawals = Withdrawal.objects.filter(
        ~Q(status=Invoice.Status.EXPIRED) and Q(shop=shop_id)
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

    balance = int(invoices_total_worth_int) - int(withdrawals_total_worth_int)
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


class CurrencyViewSet(ModelViewSet):
    queryset = Currency.objects.all()
    serializer_class = CurrencySerializer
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

        currencies = Currency.objects.filter(disable=False)
        for currency in currencies:
            price: int = coin_market_cap.get_currency_price(currency.code)
            currency.price = price
            currency.save()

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

        fees = Fee.objects.filter(currency__disable=False)
        for fee in fees:
            blockchain = BlockchainAdapter(f'{fee.network.code}-api')
            fee_amount = blockchain.get_fee(fee.currency.code)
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
        "currency": ["exact"],
        "currency__name": ["exact"],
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
        currency: Currency = payment.currency
        blockchain = BlockchainAdapter(f'{network.code}-api')
        transactions = blockchain.get_transaction(address)

        for tx in transactions:
            if address == tx['receiver'] and currency.code == tx['currency']:
                block_date = datetime.datetime.fromtimestamp(tx["time"])
                Deposit.objects.create(
                    transaction_hash=tx['hash'],
                    sender=tx['sender'],
                    receiver=tx['receiver'],
                    amount=tx['amount'],
                    currency=currency,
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
            url = f'{payment.network.native_currency.code}-api'
            blockchain = BlockchainAdapter(url)
            transactions = blockchain.get_transaction(payment.address)

            for tx in transactions:
                deposit_condition = (
                    payment.address == tx['receiver'] and
                    payment.currency.code == tx['currency'] and
                    payment.enough(int(tx['amount']))
                )
                transfer_condition = (
                    payment.address == tx['sender'] and
                    payment.currency.code == tx['currency']
                )
                loan_condition = (
                    payment.network.bank_wallet == tx['sender'] and
                    tx['currency'] == payment.network.native_currency.code
                )
                repay_condition = (
                    payment.network.bank_wallet == tx['receiver'] and
                    payment.network.native_currency.code == tx['currency']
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
                        "currency": payment.currency,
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
            except InsufficientNativeCurrency:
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
            except InvalidCurrency:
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
            except InvalidCurrency:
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


class PublicCurrencyViewSet(ReadOnlyModelViewSet):
    throttle_scope = 'public'
    queryset = Currency.objects.all()
    serializer_class = PublicCurrencySerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at"]


class PublicInvoiceViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = 'public'
    queryset = Invoice.objects.all()
    serializer_class = PublicInvoiceSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicInvoiceGeneratePaymentSerializer,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        serializer = PublicInvoiceGeneratePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        invoice = get_object_or_404(Invoice, pk=pk)
        if hasattr(invoice, 'payment'):
            raise Duplicate("duplicate payment, please create another invoice")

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
        currency = validated_data["currency"]
        try:
            currency.networks.get(id=network.id)
        except ObjectDoesNotExist:
            raise InvalidNetwork(
                detail=f"{network.name} network is not valid for selected currency",
            )

        amount: int = invoice.amount
        invoice_crypto = (amount * 10 ** currency.decimals) // currency.price

        payment = Payment(
            invoice=invoice,
            network=network,
            currency=currency,
            invoice_crypto=invoice_crypto,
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
    queryset = Fee.objects.all()
    serializer_class = PublicFeeSerializer


# endregion


# region Selves

class SelfInvoiceViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = 'self'
    queryset = Invoice.objects.all()
    serializer_class = SelfInvoiceSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "payment__currency__code": ["exact"],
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
        serializer = SelfInvoiceSerializer(self.get_queryset(), many=True)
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
            currency=validated_data['currency'],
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
        invoices = Invoice.objects.filter(
            shop=shop
        )

        countable_invoices = (
            invoices
            .prefetch_related("payment")
            .filter(status=Invoice.Status.COMPLETED)
        )

        if "created_at__gt" in request.query_params:
            countable_invoices = countable_invoices.filter(
                created_at__gt=request.query_params["created_at__gt"],
            )
        if "created_at__lt" in request.query_params:
            countable_invoices = countable_invoices.filter(
                created_at__lt=request.query_params["created_at__lt"],
            )

        invoices_total_worth = countable_invoices.aggregate(Sum("amount"))[
            "amount__sum"
        ]

        invoices_grouped_by = countable_invoices \
            .values("payment__network") \
            .annotate(
            network_total=Sum("amount") / (10 ** PRICE_DECIMALS),
            network_name=F("payment__network__name"),
            currency_code=F("payment__currency__code"),
        )

        invoices_grouped_by_extended = invoices_grouped_by.annotate(
            network_total_float=Cast(
                "network_total", output_field=FloatField()
            )
        )

        invoices_grouped_by_extended = invoices_grouped_by_extended.order_by(
            "-network_total",
        )

        results: list = []
        if invoices_total_worth:
            invoices_total_worth /= (10 ** PRICE_DECIMALS)
            results = invoices_grouped_by_extended.annotate(
                percent=(F("network_total_float") / invoices_total_worth) * 100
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

        # invoices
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

        # invoices
        start = timezone.now() - timedelta(days=30)
        countable_invoices = Invoice.objects.filter(
            shop=pk,
            status=Invoice.Status.COMPLETED,
            created_at__gt=start,
        )
        invoices_total_worth = countable_invoices.aggregate(Sum("amount"))[
            "amount__sum"
        ]

        invoices_total_worth_int: int
        if invoices_total_worth is None:
            invoices_total_worth_int = 0
        else:
            invoices_total_worth /= (10 ** PRICE_DECIMALS)
            invoices_total_worth_int = invoices_total_worth

        result = {"average": int(invoices_total_worth_int / 30)}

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
        serializer_class=SelfShopGenerateInvoiceSerializer,
        url_path="generate-invoice",
    )
    def generate_invoice(self, request: Request, pk=None) -> Response:
        serializer = SelfShopGenerateInvoiceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(Shop, pk=pk)
        if not shop.webhook_url:
            raise EmptyWebhook()

        amount = int(validated_data["amount"] * 10 ** PRICE_DECIMALS)

        invoice = Invoice.objects.create(
            shop=shop,
            amount=amount,
            price_currency=validated_data['price_currency'],
            method=Invoice.Method.ONLINE,
        )

        serializer = BaseInvoiceSerializer(invoice)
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
            payment__invoice__shop__owner=self.request.user.pk,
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
            raise ServiceUnavailable()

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
                message=f"{network.name} network is not valid for selected currency"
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
            currency.price * 10 ** currency.decimals
        )
        serializer.validated_data["expected_crypto"] = expected_amount

        # check withdraw validation wrt balance
        balance = calculate_total_transactions_income(shop_id=shop.id)
        if input_fiat_amount > balance:
            raise ValidationError("Withdraw value cannot be more than balance")

        serializer.validated_data["expected_crypto"] = expected_amount
        withdrawal = serializer.save()

        real_expected_amount = expected_amount / 10 ** currency.decimals
        # add to queue to be processed by binance
        withdraw_queue.publish({
            'withdrawal_id': str(withdrawal.id),
            'currency': currency.name,
            'network': network.name,
            'amount': round(real_expected_amount, currency.decimals),
            'address': serializer.validated_data["address"],
        })

        return Response(serializer.data)

# endregion
