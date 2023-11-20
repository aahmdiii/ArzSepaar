from django.core.management import call_command
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.mixins import (
    RetrieveModelMixin,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.status import (
    HTTP_204_NO_CONTENT,
    HTTP_403_FORBIDDEN,
)
from rest_framework.viewsets import (
    GenericViewSet,
    ModelViewSet,
)

from backend.libs.coinmarketcap import CoinMarketCapAdapter
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.srvs.gateway.core.authentication import (
    TestEnvironmentAuthentication,
)
from backend.srvs.gateway.core.models import (
    Block,
    Coin,
    Conversion,
    Currency,
    DonationLink,
    Hook,
    Invoice,
    Network,
    Payment,
    PosLink,
    SubscriptionCustomer,
    Transaction,
    User,
    Withdrawal,
)
from backend.srvs.gateway.core.serializers import (
    BlockSerializer,
    CoinSerializer,
    ConversionSerializer,
    ConversionUpdateBinanceWithdrawIdSerializer,
    ConversionUpdateConvertedSerializer,
    ConversionUpdateTransferTransactionSerializer,
    CreateBinanceWithdrawSerializer,
    CreateConversionTransferSerializer,
    CurrencySerializer,
    EmptySerializer,
    HookSerializer,
    InvoiceSerializer,
    NetworkSerializer,
    PaymentSerializer,
    PublicDonationLinkSerializer,
    PublicGenerateDonationPayment,
    PublicGeneratePosPayment,
    PublicGenerateSubscriptionCustomerPayment,
    PublicInvoiceGeneratePaymentSerializer,
    PublicInvoiceSerializer,
    PublicPaymentSerializer,
    PublicPosLinkSerializer,
    PublicSubscriptionCustomerSerializer,
    TransactionSerializer,
    UserUpdateKYCStateSerializer,
    WithdrawalSerializer,
    WithdrawalUpdateTransactionHashSerializer,
)
from backend.srvs.gateway.core.settings import (
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE,
)
from backend.srvs.gateway.settings import DEBUG

# region declarations


# TODO: replace these with microservices clients
withdraw_queue = RabbitAdapter(
    url=RABBIT_URL,
    queue=WITHDRAW_RABBIT_QUEUE,
)
coin_market_cap = CoinMarketCapAdapter(
    api_url=COIN_MARKET_CAP_API_URL,
    secret_key=COIN_MARKET_CAP_SECRET_KEY,
    price_decimals=PRICE_DECIMALS,
)


# endregion


# region private views


class NetworkViewSet(ModelViewSet):
    queryset = Network.objects.all()
    serializer_class = NetworkSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["name"]

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-balances",
    )
    def update_balances(self, request: Request) -> Response:
        _ = request
        del request

        networks: list[Network] = Network.objects.all()
        for network in networks:
            if not Currency.objects.filter(network=network, disable=False).exists():
                continue
            balance: int = network.get_balance()
            network.bank_balance = balance
            network.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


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


class SubscriptionCustomerViewSet(ModelViewSet):
    queryset = SubscriptionCustomer.objects.all()
    serializer_class = PublicSubscriptionCustomerSerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="send-email",
    )
    def send_enmail(self, request: Request) -> Response:
        _ = request
        del request

        SubscriptionCustomer.objects.send_emails()

        return Response(status=status.HTTP_204_NO_CONTENT)


class InvoiceViewSet(ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer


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
        "wallet__address": ["icontains"],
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
        url_path="collect-or-delegate",
    )
    def collect_or_delegate(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.collect_or_delegate()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="collect",
    )
    def collect(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.collect()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="reclaim",
    )
    def reclaim(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.reclaim()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ConversionViewSet(ModelViewSet):
    queryset = Conversion.objects.all()
    serializer_class = ConversionSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=ConversionUpdateTransferTransactionSerializer,
        url_path="convert",
    )
    def convert(self, request: Request, pk=None) -> Response:
        serializer = ConversionUpdateTransferTransactionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)

        transfer_transaction = get_object_or_404(Transaction, pk=validated_data["transfer_id"])
        conversion.transfer_transaction = transfer_transaction
        conversion.save()

        conversion.convert()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=ConversionUpdateConvertedSerializer,
        url_path="update-converted",
    )
    def update_converted(self, request: Request, pk=None) -> Response:
        serializer = ConversionUpdateConvertedSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.converted = True
        conversion.converted_amount = validated_data["converted_amount"]
        conversion.save()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=ConversionUpdateBinanceWithdrawIdSerializer,
        url_path="update-binance-withdraw-id-and-verify",
    )
    def update_binance_withdraw_id_and_verify(self, request: Request, pk=None) -> Response:
        serializer = ConversionUpdateBinanceWithdrawIdSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.binance_withdraw_id = validated_data["binance_withdraw_id"]
        conversion.save()

        conversion.verify_binance_withdraw()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=CreateBinanceWithdrawSerializer,
        url_path="create-binance-withdraw",
    )
    def create_binance_withdraw(self, request: Request, pk=None) -> Response:
        serializer = CreateBinanceWithdrawSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.create_binance_withdraw(
            receiver=validated_data["receiver"],
            amount=validated_data["amount"],
            coin=validated_data["coin"],
            sender=validated_data["sender"],
            hash_=validated_data["hash"],
            time=validated_data["time"],
            network=validated_data["network"],
            fee=validated_data["fee"],

        )
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=CreateConversionTransferSerializer,
        url_path="create-conversion-transfer",
    )
    def create_conversion_transfer(self, request: Request, pk=None) -> Response:
        serializer = CreateConversionTransferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = get_object_or_404(Conversion, pk=pk)
        transaction = conversion.create_transfer(
            receiver=validated_data["receiver"],
            amount=validated_data["amount"],
            currency=validated_data["currency"],
            sender=validated_data["sender"],
            hash_=validated_data["hash"],
            time=validated_data["time"],
            fee=validated_data["fee"],

        )
        result_serializer = CreateConversionTransferSerializer(instance=transaction)
        return Response(status=status.HTTP_201_CREATED, data=result_serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="binance-withdraw",
    )
    def binance_withdraw(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.binance_withdraw()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TransactionViewSet(ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer


class WithdrawalViewSet(ModelViewSet):
    queryset = Withdrawal.objects.all()
    serializer_class = WithdrawalSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=WithdrawalUpdateTransactionHashSerializer,
        url_path="update-withdrawal-tx-hash",
    )
    def update_withdrawal_tx_hash(self, request: Request, pk=None) -> Response:
        withdrawal: Withdrawal = get_object_or_404(Withdrawal, pk=pk)

        serializer = WithdrawalUpdateTransactionHashSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        withdrawal.transaction_hash = validated_data["transaction_hash"]
        withdrawal.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


class BlockViewSet(ModelViewSet):
    queryset = Block.objects.all()
    serializer_class = BlockSerializer


class UsersViewSet(GenericViewSet):
    queryset = User.objects.all()

    @action(
        methods=["post"],
        detail=False,
        url_path="update-kyc-state",
        serializer_class=UserUpdateKYCStateSerializer,
    )
    def update_kyc_state(self, request: Request) -> Response:
        serializer = UserUpdateKYCStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        user: User = get_object_or_404(User, email=validated_data["externalUserId"])
        user.update_kyc_status(validated_data)

        return Response(status=HTTP_204_NO_CONTENT)


class HookViewSet(ModelViewSet):
    queryset = Hook.objects.all()
    serializer_class = HookSerializer


# endregion


# region public views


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
        invoice = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"invoice": invoice})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PublicPaymentViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = Payment.objects.all()
    serializer_class = PublicPaymentSerializer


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

        call_command("loaddata", "currencies")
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

        call_command("loaddata", "users")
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

        call_command("loaddata", "transactions")
        return JsonResponse(
            data={"message": "Transactions data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="create-views")
    def create_views(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("createviewtable")
        return JsonResponse(
            data={"message": "Views have been created."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="reset")
    def reset(self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("flush", interactive=False)
        call_command("loaddata", "currencies")
        call_command("loaddata", "users")
        call_command("loaddata", "transactions")
        call_command("createviewtable")

        return JsonResponse(
            data={"message": "Database have been reset."},
            status=200,
        )


class PublicDonationLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = DonationLink.objects.all()
    serializer_class = PublicDonationLinkSerializer
    lookup_field = "slug"

    def retrieve(self, request, *args, **kwargs):
        donation_link: DonationLink = self.get_object()
        donation_link.visited_count += 1
        donation_link.save()
        return super().retrieve(request, args, kwargs)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicGenerateDonationPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, slug=None) -> Response:
        donation = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"donation": donation})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PublicPosLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = PosLink.objects.all()
    serializer_class = PublicPosLinkSerializer
    lookup_field = "slug"

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicGeneratePosPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, slug=None) -> Response:
        pos_link = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"pos_link": pos_link})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PublicSubscriptionCustomerViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = SubscriptionCustomer.objects.all()
    serializer_class = PublicSubscriptionCustomerSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicGenerateSubscriptionCustomerPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        subscription_customer = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"subscription_customer": subscription_customer})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


# endregion


