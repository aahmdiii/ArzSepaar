from django.contrib.auth.models import Group
from django.core.management import call_command
from django.db import IntegrityError
from django.db.models import (
    QuerySet,
)
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from ipware import get_client_ip
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.mixins import (
    CreateModelMixin,
    DestroyModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
    UpdateModelMixin,
)
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.serializers import ValidationError
from rest_framework.status import (
    HTTP_200_OK,
    HTTP_201_CREATED,
    HTTP_204_NO_CONTENT,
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
from backend.srvs.gateway.api.authentication import (
    TestEnvironmentAuthentication,
)
from backend.srvs.gateway.api.exceptions import (
    DisabledCoin,
    Duplicate,
    EmptyPayment,
    EmptyWebhook,
    GenerateInvoiceForDeactivatedShop,
    InsufficientNativeCurrency,
    InvalidCurrency,
    InvalidIPException,
)
from backend.srvs.gateway.api.models import (
    AffiliateDepositsViewTable,
    AffiliateReferralViewTable,
    Block,
    Coin,
    Conversion,
    Currency,
    DailyCurrencyDepositViewTable,
    DailyDepositViewTable,
    DonationLink,
    Hook,
    Invoice,
    MassWithdrawal,
    Member,
    MonthlyDepositViewTable,
    Network,
    Payment,
    PosLink,
    PreliminaryTransaction,
    ReferralLink,
    Session,
    Shop,
    ShopCurrency,
    ShopIP,
    ShopToken,
    ShopWallet,
    Subscription,
    SubscriptionCustomer,
    Transaction,
    User,
    Withdrawal,
)
from backend.srvs.gateway.api.permissions import (
    AllowedIpList,
    CustomDjangoModelPermission,
    IsOwnerOrMemberPermission,
    WithKYCPermission,
    WithOTPPermission,
    WithPasswordPermission,
)
from backend.srvs.gateway.api.serializers import (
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
    GenerateConversionSerializer,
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
    SelfAffiliateReferralSerializer,
    SelfAffiliateStatsSerializer,
    SelfConversionSerializer,
    SelfDailyAffiliateDepositSerializer,
    SelfDailyDepositCurrencySerializer,
    SelfDonationLinkSerializer,
    SelfGenerateDonationLinkSerializer,
    SelfGenerateMassWithdrawalSerializer,
    SelfGeneratePaymentSerializer,
    SelfGeneratePosLinkSerializer,
    SelfGenerateReferralLinkSerializer,
    SelfGenerateSubscriptionSerializer,
    SelfInviteSubscriptionCustomerSerializer,
    SelfInvoiceSerializer,
    SelfMemberSerializer,
    SelfMemberUpsertSerializer,
    SelfPaymentSerializer,
    SelfPeriodicallyDepositSerializer,
    SelfPosLinkSerializer,
    SelfReferralLinkSerializer,
    SelfShopBalanceSerializer,
    SelfShopCreateSerializer,
    SelfShopCurrencySerializer,
    SelfShopEstimatedBalanceSerializer,
    SelfShopGenerateAffiliateWithdrawalSerializer,
    SelfShopGenerateInvoiceSerializer,
    SelfShopGenerateWithdrawalSerializer,
    SelfShopIPSerializer,
    SelfShopSerializer,
    SelfShopTokenSerializer,
    SelfShopTotalInvoicesDigestSerializer,
    SelfShopUpdateWithPasswordSerializer,
    SelfShopWalletSerializer,
    SelfSubscriptionSerializer,
    SelfUserSerializer,
    SelfWithdrawalSerializer,
    SessionSerializer,
    SupportAcceptConversionSerializer,
    SupportAcceptWithdrawalSerializer,
    SupportAffiliateStatsSerializer,
    SupportAffiliateUserSerializer,
    SupportBuyNetworkSerializer,
    SupportConversionSerializer,
    SupportCurrencySerializer,
    SupportGroupSerializer,
    SupportInvoiceSerializer,
    SupportManualTransferPayment,
    SupportManualWithdrawalSerializer,
    SupportNetworkSerializer,
    SupportPaymentPrivateKeySerializer,
    SupportPaymentSerializer,
    SupportReferralLinkSerializer,
    SupportShopCurrencySerializer,
    SupportShopIPSerializer,
    SupportShopSerializer,
    SupportShopTokenSerializer,
    SupportShopWalletSerializer,
    SupportTransactionSerializer,
    SupportUserSerializer,
    SupportWithdrawalSerializer,
    TransactionSerializer,
    UserUpdateKYCStateSerializer,
    WithdrawalSerializer,
    WithdrawalUpdateTransactionHashSerializer,
)
from backend.srvs.gateway.api.settings import (
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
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
    coin_market_cap_api_url=COIN_MARKET_CAP_API_URL,
    coin_market_cap_secret_key=COIN_MARKET_CAP_SECRET_KEY,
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
        url_path="generate-invoice-payment",
    )
    def generate_invoice_payment(self, request: Request, pk=None) -> Response:
        invoice = get_object_or_404(Invoice, pk=pk)

        serializer = PublicInvoiceGeneratePaymentSerializer(data=request.data)
        serializer.context["invoice"] = invoice
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"])

        if hasattr(invoice, "payment"):
            raise Duplicate("duplicate payment, please create another invoice")

        if currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )

        wallet = currency.network.get_wallet()

        payment = Payment(
            preliminary_transaction=invoice,
            currency=currency,
            wallet=wallet,
            type=Payment.Type.INVOICE_PAYMENT,
        )
        payment.save()

        serializer = PublicInvoiceGeneratePaymentSerializer(instance=payment)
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
        return JsonResponse(
            data={"message": "Database have been reset."},
            status=200,
        )


class PublicDonationLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = DonationLink.objects.all()
    serializer_class = PublicDonationLinkSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicGenerateDonationPayment,
        url_path="generate-donation-payment",
    )
    def generate_donation_payment(self, request: Request, pk=None) -> Response:
        serializer = PublicGenerateDonationPayment(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"])
        donation_link: DonationLink = get_object_or_404(DonationLink, pk=pk)

        if currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )
        wallet = currency.network.get_wallet()

        payment = Payment(
            preliminary_transaction=donation_link,
            currency=currency,
            wallet=wallet,
            type=Payment.Type.DONATION_PAYMENT,
            amount=int(validated_data["amount"] * 10 ** currency.coin.decimals),
            donation_name=validated_data.get("name"),
            donation_email=validated_data.get("email"),
            donation_phone=validated_data.get("phone"),
            donation_social_link=validated_data.get("social_link"),
        )
        payment.save()

        serializer = PublicGenerateDonationPayment(instance=payment)
        return Response(serializer.data)


class PublicPosLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = PosLink.objects.all()
    serializer_class = PublicPosLinkSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicGeneratePosPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        serializer = PublicGeneratePosPayment(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"]["name"])
        pos_link: PosLink = get_object_or_404(self.get_queryset(), pk=pk)

        if currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )
        wallet = currency.network.get_wallet()

        payment = Payment(
            preliminary_transaction=pos_link,
            currency=currency,
            wallet=wallet,
            type=Payment.Type.DONATION_PAYMENT,
            amount=int(validated_data["standard_amount"] * 10 ** currency.coin.decimals),
        )
        payment.save()

        serializer = PublicGeneratePosPayment(instance=payment)
        return Response(serializer.data)


class PublicSubscriptionCustomerViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = SubscriptionCustomer.objects.all()
    serializer_class = PublicSubscriptionCustomerSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PublicGenerateSubscriptionCustomerPayment,
        url_path="generate-subscription-customer-payment",
    )
    def generate_subscription_customer_payment(self, request: Request, pk=None) -> Response:
        serializer = PublicGenerateSubscriptionCustomerPayment(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"]["name"])
        subscription_customer: SubscriptionCustomer = get_object_or_404(SubscriptionCustomer, pk=pk)

        if currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )
        wallet = currency.network.get_wallet()
        payment = Payment(
            preliminary_transaction=subscription_customer.subscription,
            currency=currency,
            wallet=wallet,
            type=Payment.Type.DONATION_PAYMENT,
            donation_name=validated_data.get("name"),
            donation_email=validated_data.get("email"),
            donation_phone=validated_data.get("phone"),
            donation_social_link=validated_data.get("social_link"),
            subscription_customer=subscription_customer,
        )
        payment.save()

        serializer = PublicGenerateSubscriptionCustomerPayment(instance=payment)
        return Response(serializer.data)


# endregion


# region self views


class SelfUserViewSet(
    ListModelMixin,
    GenericViewSet,
):
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SelfUserSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return User.objects.filter(id=user.id)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfUserSerializer,
        url_path="update-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
    )
    def update_with_password(self, request: Request) -> Response:
        user: User = self.get_queryset().first()
        serializer = SelfUserSerializer(instance=user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class SelfSessionViewSet(ReadOnlyModelViewSet):
    queryset = Session.objects.all()
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SessionSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return Session.objects.filter(user=user.id).all()


class SelfShopViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    UpdateModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    queryset = Shop.objects.all()
    throttle_scope = "self"
    serializer_class = SelfShopSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = {
        "created_at": ["gt", "lt"],
    }

    def get_queryset(self) -> QuerySet:
        user: User = User.objects.get(id=self.request.user.id)
        return user.available_shops

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-mass-withdrawal",
        serializer_class=SelfGenerateMassWithdrawalSerializer,
    )
    def generate_mass_withdrawal(self, request: Request, pk) -> HttpResponse:
        serializer = SelfGenerateMassWithdrawalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(self.get_queryset(), pk=pk)
        mass_withdrawal: MassWithdrawal = MassWithdrawal(
            shop=shop,
        )
        mass_withdrawal.save()
        for item in validated_data["transaction_requests"]:
            currency: Currency = get_object_or_404(Currency, name=item["currency"]["name"])
            amount = item["standard_amount"] * 10 ** currency.coin.decimals
            withdrawal: Withdrawal = Withdrawal(
                currency=currency,
                amount=amount,
                address=item["withdrawal"]["address"],
                preliminary_transaction=mass_withdrawal,
                fee=0,
                commission=0,
                type=Withdrawal.Type.MASS_WITHDRAWAL,
            )
            withdrawal.save()

        result_serializer = SelfGenerateMassWithdrawalSerializer(instance=mass_withdrawal)
        return Response(status=HTTP_201_CREATED, data=result_serializer.data)

    @action(
        methods=["post"],
        detail=False,
        url_path="create-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
        serializer_class=SelfShopCreateSerializer,
    )
    def create_with_password(self, request: Request) -> Response:
        serializer = SelfShopCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        user: User = User.objects.get(id=request.user.id)
        shop: Shop = Shop.objects.create(
            owner=user,
            name=validated_data.get("name"),
        )

        result_serializer = SelfShopCreateSerializer(instance=shop)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopUpdateWithPasswordSerializer,
        url_path="update-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
    )
    def update_with_password(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        serializer = SelfShopUpdateWithPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop.update(
            name=validated_data.get("name"),
            active=validated_data.get("active"),
            webhook_url=validated_data.get("webhook_url"),
        )

        result_serializer = SelfShopUpdateWithPasswordSerializer(instance=shop)
        return Response(result_serializer.data, status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="default",
    )
    def default(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)

        # set all shops to not default
        Shop.objects.filter(owner=request.user).update(default=False)

        # set selected shop to default
        shop.default = True
        shop.save()

        serializer = SelfShopSerializer(shop, many=False)
        return Response(serializer.data)

    @action(
        methods=["get"],
        detail=True,
        url_path="total-deposits-summary",
    )
    def total_deposits_summary(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        summary = shop.get_total_deposits_summary()
        result_serializer = SelfShopTotalInvoicesDigestSerializer(summary)
        return Response(result_serializer.data)

    @action(
        detail=True,
        serializer_class=SelfShopBalanceSerializer,
        url_path="balance",
    )
    def balance(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), id=pk)
        serializer = SelfShopBalanceSerializer(shop.balances, many=True)
        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=SelfShopBalanceSerializer,
        url_path="affiliate-balance",
    )
    def affiliate_balance(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), id=pk)
        serializer = SelfShopBalanceSerializer(shop.affiliate_balances, many=True)
        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=SelfShopBalanceSerializer,
        url_path="estimated-balance",
    )
    def estimated_balance(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), id=pk)
        serializer = SelfShopEstimatedBalanceSerializer(shop.estimated_balance)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-invoice",
        serializer_class=SelfShopGenerateInvoiceSerializer,
    )
    def generate_invoice(self, request: Request, pk=None) -> Response:
        shop = get_object_or_404(self.get_queryset(), pk=pk)
        if not shop.webhook_url:
            raise EmptyWebhook

        if not shop.active:
            raise GenerateInvoiceForDeactivatedShop

        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"])

        amount = int(validated_data["amount"] * 10 ** currency.coin.decimals)

        invoice = Invoice.objects.create(
            shop=shop,
            amount=amount,
            currency=currency,
            method=Invoice.Method.ONLINE,
            order_description=validated_data["order_description"],
            order_id=validated_data["order_id"],
            fixed_rate=validated_data["fixed_rate"],
            fee_paid_by_user=validated_data.get("fee_paid_by_user"),
            commission_paid_by_user=validated_data.get("commission_paid_by_user"),
        )

        result_serializer = self.serializer_class(instance=invoice)
        return Response(result_serializer.data, status=HTTP_200_OK)

    @action(
        methods=["get"],
        detail=True,
        serializer_class=SelfAffiliateStatsSerializer,
        url_path="affiliate-stats",
    )
    def affiliate_stats(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop = get_object_or_404(self.get_queryset(), pk=pk)
        total, referral_count = shop.affiliate_total()
        withdrawals = shop.affiliate_withdrew()
        expected = shop.affiliate_expected()

        referral_link = shop.referral_links.first()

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
        methods=["post"],
        detail=True,
        serializer_class=SelfGenerateReferralLinkSerializer,
        url_path="generate-referral-link",
    )
    def generate_referral_link(self, request: Request, pk=None) -> Response:
        shop = get_object_or_404(self.get_queryset(), pk=pk)
        serializer = self.serializer_class(
            data=request.data,
            context={"shop": shop},
        )
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()

        result_serializer = self.serializer_class(instance=instance)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        url_path="upsert-membership-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
        serializer_class=SelfMemberUpsertSerializer,
    )
    def upsert_membership(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(Shop, pk=pk, owner=request.user)
        serializer = self.serializer_class(
            data=request.data,
            context={"shop": shop},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopGenerateWithdrawalSerializer,
        url_path="generate-withdraw",
        ordering_fields=["created_at"],
        permission_classes=[IsAuthenticated, WithKYCPermission, WithOTPPermission],
    )
    def generate_withdraw(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)

        client_ip, _ = get_client_ip(request)
        if (not client_ip) or (not shop.verify_ip(client_ip)):
            raise InvalidIPException

        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"])

        preliminary_transaction = PreliminaryTransaction.objects.create(shop=shop)
        withdrawal = Withdrawal(
            preliminary_transaction=preliminary_transaction,
            currency=currency,
            amount=(validated_data.get("amount") * 10 ** currency.coin.decimals),
            note=validated_data.get("note"),
            address=validated_data.get("address"),
            type=Withdrawal.Type.WITHDRAW,
        )
        withdrawal.save()

        result_serializer = self.serializer_class(instance=withdrawal)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SelfShopGenerateAffiliateWithdrawalSerializer,
        url_path="generate-affiliate-withdraw",
        ordering_fields=["created_at"],
        permission_classes=[IsAuthenticated, WithKYCPermission, WithOTPPermission],
    )
    def generate_affiliate_withdraw(self, request: Request, pk=None) -> Response:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)

        client_ip, _ = get_client_ip(request)
        if (not client_ip) or (not shop.verify_ip(client_ip)):
            raise InvalidIPException

        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = Currency.objects.get(name="USDTTRC20")

        preliminary_transaction = PreliminaryTransaction.objects.create(shop=shop)
        withdrawal = Withdrawal(
            preliminary_transaction=preliminary_transaction,
            currency=currency,
            amount=(validated_data.get("amount") * 10 ** currency.coin.decimals),
            note=validated_data.get("note"),
            address=validated_data.get("address"),
            type=Withdrawal.Type.AFFILIATE_WITHDRAW,
        )
        withdrawal.save()

        result_serializer = self.serializer_class(instance=withdrawal)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-conversion",
        serializer_class=GenerateConversionSerializer,
    )
    def generate_conversion(self, request: Request, pk) -> Response:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)

        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(
            Currency,
            name=validated_data["currency"],
        )
        destination_currency: Currency = get_object_or_404(
            Currency,
            name=validated_data["destination_currency"],
        )

        preliminary_transaction = PreliminaryTransaction.objects.create(shop=shop)
        conversion: Conversion = Conversion()
        conversion.preliminary_transaction = preliminary_transaction
        conversion.currency = currency
        conversion.destination_currency = destination_currency
        conversion.amount = (validated_data["amount"] * 10 ** currency.coin.decimals)
        conversion.type = Conversion.Type.MANUAL_CONVERT
        conversion.save()

        result_serializer = self.serializer_class(instance=conversion)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-payment",
        serializer_class=SelfGeneratePaymentSerializer,
    )
    def generate_payment(self, request: Request, pk):
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"])

        if currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )
        wallet = currency.network.get_wallet()
        wallet.save()

        preliminary = PreliminaryTransaction(
            shop=shop,
        )
        preliminary.save()
        payment = Payment(
            wallet=wallet,
            preliminary_transaction=preliminary,
            currency=currency,
            type=Payment.Type.PAYMENT,
            fixed_rate=validated_data["fixed_rate"],
            fee_paid_by_user=validated_data["fee_paid_by_user"],
            commission_paid_by_user=validated_data["commission_paid_by_user"],
            amount=int(validated_data["amount"] * 10 ** currency.coin.decimals),
        )
        payment.save()

        result_serializer = self.serializer_class(instance=payment)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-donation-link",
        serializer_class=SelfGenerateDonationLinkSerializer,
    )
    def generate_donation_link(self, request: Request, pk) -> HttpResponse:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        serializer = SelfGenerateDonationLinkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        donation_link = DonationLink(
            shop=shop,
            slug=validated_data["slug"],
            require_email=validated_data["require_email"],
            show_email=validated_data["show_email"],
            require_phone=validated_data["require_phone"],
            show_phone=validated_data["show_phone"],
            require_name=validated_data["require_name"],
            show_name=validated_data["show_name"],
            require_social_link=validated_data["require_social_link"],
            show_social_link=validated_data["show_social_link"],
        )
        donation_link.save()
        result_serializer = SelfDonationLinkSerializer(instance=donation_link)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-pos-link",
        serializer_class=SelfGeneratePosLinkSerializer,
    )
    def generate_pos_link(self, request: Request, pk) -> HttpResponse:
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        serializer = SelfGeneratePosLinkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        pos_link = PosLink(
            shop=shop,
            slug=validated_data["slug"],
        )
        pos_link.save()
        result_serializer = SelfGeneratePosLinkSerializer(instance=pos_link)
        return Response(result_serializer.data, status=HTTP_201_CREATED)

    @action(
        methods=["post"],
        detail=True,
        url_path="generate-subscription",
        serializer_class=SelfGenerateSubscriptionSerializer,
    )
    def generate_subscription(self, request: Request, pk) -> HttpResponse:
        serializer = SelfGenerateSubscriptionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        shop = get_object_or_404(self.get_queryset(), pk=pk)
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"])
        amount = validated_data["standard_amount"] * 10 ** currency.coin.decimals
        subscription = Subscription(
            shop=shop,
            interval_day=validated_data["interval_day"],
            title=validated_data["title"],
            currency=currency,
            amount=amount,
        )
        subscription.save()
        result_serializer = SelfGenerateSubscriptionSerializer(instance=subscription)
        return Response(status=HTTP_201_CREATED, data=result_serializer.data)

    class SelfShopTokenViewSet(
        CreateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = ShopToken.objects.all()
        serializer_class = SelfShopTokenSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created": ["gt", "lt"],
            "user": ["exact"],
            "user__email": ["icontains"],
            "shop": ["exact"],
        }

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return ShopToken.objects.filter(shop=shop)

        def create(self, request, *args, **kwargs):
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            token: ShopToken = ShopToken.objects.create(user_id=shop.owner_id, shop=shop)
            serializer = SelfShopTokenSerializer(instance=token)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    class SelfMemberViewSet(
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Member.objects.all()
        serializer_class = SelfMemberSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
            "user": ["exact"],
            "user__email": ["icontains"],
            "invoices": ["exact"],
            "payments": ["exact"],
            "api_keys": ["exact"],
            "balances": ["exact"],
            "shop_settings": ["exact"],
        }

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Member.objects.filter(shop=shop)

    class SelfDonationLinkViewSet(
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = DonationLink.objects.all()
        serializer_class = SelfDonationLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return DonationLink.objects.filter(shop=shop)

    class SelfPosLinkViewSet(
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = PosLink.objects.all()
        serializer_class = SelfPosLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return PosLink.objects.filter(shop=shop)

    class SelfSubscriptionViewSet(
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Subscription.objects.all()
        serializer_class = SelfSubscriptionSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Subscription.objects.filter(shop=shop)

        @action(
            methods=["post"],
            url_path="invite_subscription_customer",
            detail=True,
            serializer_class=SelfInviteSubscriptionCustomerSerializer,
        )
        def invite_subscription_customer(self, request: Request, pk=None) -> Response:
            serializer = SelfInviteSubscriptionCustomerSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            validated_data = serializer.validated_data
            subscription: Subscription = get_object_or_404(self.get_queryset(), pk=pk)

            subscription_customer = SubscriptionCustomer(
                email=validated_data["email"],
                subscription=subscription,
            )
            subscription_customer.save()
            result_serializer = SelfInviteSubscriptionCustomerSerializer(instance=subscription_customer)
            return Response(status=HTTP_201_CREATED, data=result_serializer.data)

    class SelfDailyCurrenciesDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = DailyCurrencyDepositViewTable.objects.all()
        throttle_scope = "self"
        serializer_class = SelfDailyDepositCurrencySerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return DailyCurrencyDepositViewTable.objects.filter(shop=shop)

        def list(self, request: Request, **kwargs) -> Response:
            filtered_qs: QuerySet = self.filter_queryset(self.get_queryset())

            currencies_shares = DailyCurrencyDepositViewTable.currencies_shares(filtered_qs)
            currencies_shares = self.paginate_queryset(currencies_shares)
            result_serializer = SelfDailyDepositCurrencySerializer(
                currencies_shares,
                many=True,
            )
            return self.get_paginated_response(result_serializer.data)

    class SelfDailyDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = DailyDepositViewTable.objects.all()
        throttle_scope = "self"
        serializer_class = SelfPeriodicallyDepositSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return DailyDepositViewTable.objects.filter(shop=shop)

    class SelfMonthlyDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = MonthlyDepositViewTable.objects.all()
        throttle_scope = "self"
        serializer_class = SelfPeriodicallyDepositSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return MonthlyDepositViewTable.objects.filter(shop=shop)

    class SelfDailyAffiliateDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = AffiliateDepositsViewTable.objects.all()
        throttle_scope = "self"
        serializer_class = SelfDailyAffiliateDepositSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "email": ["icontains"],
            "level": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return AffiliateDepositsViewTable.objects.filter(shop=shop)

    class SelfAffiliateReferralViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = AffiliateReferralViewTable.objects.all()
        throttle_scope = "self"
        serializer_class = SelfAffiliateReferralSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "email": ["icontains"],
            "level": ["exact"],
        }
        ordering_fields = ["total_amount", "transaction_count"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return AffiliateReferralViewTable.objects.filter(shop=shop)

    class SelfPaymentsViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Payment.objects.all()
        throttle_scope = "self"
        serializer_class = SelfPaymentSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "wallet__address": ["icontains"],
            "order_id": ["icontains"],
            "transactions__transaction_hash": ["icontains"],
            "status": ["exact"],
            "currency__coin__code": ["exact"],
            "fixed_rate": ["exact"],
            "fee_paid_by_user": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Payment.objects.filter(preliminary_transaction__shop=shop)

    class SelfInvoicesViewSet(CreateModelMixin, ListModelMixin, RetrieveModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Invoice.objects.all()
        throttle_scope = "self"
        serializer_class = SelfInvoiceSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "order_id": ["icontains"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Invoice.objects.filter(shop=shop)

    class SelfConversionsViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Conversion.objects.all()
        throttle_scope = "self"
        serializer_class = SelfConversionSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "status": ["exact"],
            "currency__coin__code": ["exact"],
            "destination_currency__coin__code": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Conversion.objects.filter(preliminary_transaction__shop=shop)

    class SelfWithdrawalsViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Withdrawal.objects.all()
        throttle_scope = "self"
        serializer_class = SelfWithdrawalSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Withdrawal.objects.filter(
                preliminary_transaction__shop=shop,
                type=Withdrawal.Type.WITHDRAW,
            )

    class SelfAffiliateWithdrawalsViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = Withdrawal.objects.all()
        throttle_scope = "self"
        serializer_class = SelfWithdrawalSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return Withdrawal.objects.filter(
                preliminary_transaction__shop=shop,
                type=Withdrawal.Type.AFFILIATE_WITHDRAW,
            )

    class SelfReferralLinkViewSet(
        CreateModelMixin,
        ListModelMixin,
        RetrieveModelMixin,
        DestroyModelMixin,
        GenericViewSet,
    ):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = ReferralLink.objects.all()
        throttle_scope = "self"
        serializer_class = SelfReferralLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return ReferralLink.objects.filter(shop=shop)

        def destroy(self, request: Request, *args, **kwargs) -> Response:
            referral_link: ReferralLink = self.get_object()
            referral_link.soft_delete()
            return Response(status=HTTP_204_NO_CONTENT)

    class SelfShopCurrencyViewSet(ListModelMixin, UpdateModelMixin, GenericViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = ShopCurrency.objects.all()
        throttle_scope = "self"
        serializer_class = SelfShopCurrencySerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {}
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return ShopCurrency.objects.filter(shop=shop)

    class SelfShopWalletViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = ShopWallet.objects.all()
        throttle_scope = "self"
        serializer_class = SelfShopWalletSerializer
        filter_backends = [DjangoFilterBackend]
        filterset_fields = {
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_permissions(self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes
            if (self.action == "create") or (self.action == "update"):
                permission_classes.append(WithOTPPermission)

            return [permission() for permission in permission_classes]

        def get_queryset(self):
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return ShopWallet.objects.filter(shop=shop)

    class SelfShopIPViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, IsOwnerOrMemberPermission]
        queryset = ShopIP.objects.all()
        throttle_scope = "self"
        serializer_class = SelfShopIPSerializer
        filter_backends = [DjangoFilterBackend]
        filterset_fields = {
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }

        def get_permissions(self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes
            if (self.action == "create") or (self.action == "update"):
                permission_classes.append(WithOTPPermission)

            return [permission() for permission in permission_classes]

        def get_queryset(self):
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return ShopIP.objects.filter(shop=shop)


# endregion


# region support views


class SupportUserViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = User.objects.all()
    serializer_class = SupportUserSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "date_joined": ["gt", "lt"],
        "email": ["icontains"],
        "first_name": ["icontains"],
        "last_name": ["icontains"],
        "status": ["exact"],
        "referral_link__shop__owner__email": ["icontains"],
    }
    ordering_fields = ["date_joined"]

    @action(
        methods=["patch"],
        detail=True,
        serializer_class=SupportGroupSerializer,
        url_path="change-group",
    )
    def change_group(self, request: Request, pk=None) -> Response:
        user: User = self.get_object()
        serializer = SupportGroupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        group: Group = get_object_or_404(Group, name=validated_data["name"])
        user.groups.set([group])

        return Response(status=HTTP_200_OK)


class SupportSessionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Session.objects.all()
    serializer_class = SessionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "user": ["exact"],
        "user__email": ["icontains"],
    }
    ordering_fields = ["created_at"]


class SupportShopViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Shop.objects.all()
    serializer_class = SupportShopSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "name": ["icontains"],
        "owner": ["exact"],
        "owner__email": ["icontains"],
        "active": ["exact"],
        "default": ["exact"],
        "auto_convert": ["exact"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["get"],
        detail=True,
        serializer_class=SupportAffiliateStatsSerializer,
        url_path="affiliate-stats",
    )
    def affiliate_stats(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop = get_object_or_404(self.get_queryset(), pk=pk)
        total, referral_count = shop.affiliate_total()
        withdrawals = shop.affiliate_withdrew()
        expected = shop.affiliate_expected()

        referral_link = shop.referral_links.first()

        result_serializer = SupportAffiliateStatsSerializer(
            {
                "total": total,
                "balance": total - withdrawals,
                "expected": expected,
                "referral_count": referral_count,
                "referral_link": referral_link,
            },
        )
        return Response(result_serializer.data)

    class SupportShopIPViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ShopIP.objects.all()
        serializer_class = SupportShopIPSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "status": ["exact"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return ShopIP.objects.filter(shop=shop)

    class SupportShopWalletViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ShopWallet.objects.all()
        serializer_class = SupportShopWalletSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "status": ["exact"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return ShopWallet.objects.filter(shop=shop)

    class SupportShopTokenViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ShopToken.objects.all()
        serializer_class = SupportShopTokenSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "user": ["exact"],
            "user__email": ["icontains"],
            "created": ["gt", "lt"],
        }
        ordering_fields = ["created"]

        def get_queryset(self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return ShopToken.objects.filter(shop=shop)

    class SupportShopCurrencyViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ShopCurrency.objects.all()
        serializer_class = SupportShopCurrencySerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "currency__name": ["icontains"],
            "currency__popular": ["exact"],
            "currency__stable": ["exact"],
            "active": ["exact"],
            "auto_convert": ["exact"],
            "fee_paid_by_user": ["exact"],
            "commission_paid_by_user": ["exact"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return ShopCurrency.objects.filter(shop=shop)

    class SupportReferralLinkViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ReferralLink.objects.all()
        serializer_class = SupportReferralLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
            "name": ["icontains"],
            "page": ["exact"],
            "visited_count": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return ReferralLink.objects.filter(shop=shop)

        @action(
            methods=["get"],
            detail=True,
            serializer_class=SupportAffiliateUserSerializer,
            url_path="affiliate-users",
        )
        def affiliate_users(self, request: Request, pk=None) -> Response:
            _ = request
            del request

            referral_link: ReferralLink = get_object_or_404(ReferralLink, pk=pk)
            affiliate_users: QuerySet[User] = referral_link.registered_users
            serializer = SupportAffiliateUserSerializer(affiliate_users, many=True)
            return Response(serializer.data)


class SupportInvoiceViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Invoice.objects.all()
    serializer_class = SupportInvoiceSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "shop": ["exact"],
        "reference": ["icontains"],
        "order_id": ["icontains"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["get"],
        detail=True,
        serializer_class=SupportPaymentPrivateKeySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="private-key",
    )
    def private_key(self, request: Request, pk) -> Response:
        _ = request
        del request

        invoice: Invoice = get_object_or_404(self.get_queryset(), pk=pk)
        if not hasattr(invoice, "transaction_requests"):
            raise EmptyPayment
        payment: Payment = invoice.transaction_requests.first()
        result_serializer = SupportPaymentPrivateKeySerializer(instance=payment)
        return Response(result_serializer.data, status=status.HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        url_path="manual-transfer",
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        serializer_class=SupportManualTransferPayment,
    )
    def manual_transfer(self, request: Request, pk) -> Response:
        invoice: Invoice = get_object_or_404(self.get_queryset(), pk=pk)

        serializer = SupportManualTransferPayment(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        payment: Payment = invoice.transaction_requests.first()
        transaction = payment.manual_transfer(validated_data["tx_hash"])
        if not transaction:
            return Response(status=status.HTTP_404_NOT_FOUND)

        response_serializer = TransactionSerializer(instance=transaction)
        return Response(data=response_serializer.data)


class SupportPaymentViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Payment.objects.all()
    serializer_class = SupportPaymentSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__shop": ["exact"],
        "reference": ["icontains"],
        "order_id": ["icontains"],
        "transactions__transaction_hash": ["icontains"],
        "status": ["exact"],
        "currency__coin__code": ["exact"],
        "fixed_rate": ["exact"],
        "fee_paid_by_user": ["exact"],
        "type": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        url_path="extract",
    )
    def extract(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = self.get_object()
        try:
            payment.extract_transactions()
            serializer = self.get_serializer(payment)
            return Response(serializer.data)
        except Exception as e:
            return Response(str(e))

    @action(
        methods=["post"],
        detail=True,
        url_path="extract-internal-transaction",
    )
    def extract_internal_transaction(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = self.get_object()
        try:
            payment.extract_internal_transactions()
            serializer = self.get_serializer(payment)
            return Response(serializer.data)
        except IntegrityError as e:
            return Response(str(e))

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="transfer",
    )
    def transfer(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = self.get_object()
        try:
            payment.transfer()
            serializer = self.get_serializer(payment)
            return Response(serializer.data)
        except InsufficientNativeCurrency:
            return Response(status=status.HTTP_400_BAD_REQUEST)

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="loan",
    )
    def loan(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = self.get_object()
        try:
            payment.loan()
            serializer = self.get_serializer(payment)
            return Response(serializer.data)
        except InvalidCurrency:
            return Response(status=status.HTTP_400_BAD_REQUEST)

    @action(
        methods=["post"],
        detail=True,
        url_path="update-status",
    )
    def update_status(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = get_object_or_404(Payment, pk=pk)
        payment.save()
        serializer = self.get_serializer(payment)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        url_path="extract-multiple-deposit",
    )
    def extract_multiple_deposit(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = get_object_or_404(Payment, pk=pk)
        payment.extract_multiple_deposit_transactions()
        serializer = self.get_serializer(payment)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        url_path="extract-multiple-deposit-internal",
    )
    def extract_multiple_deposit_internal(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment = get_object_or_404(Payment, pk=pk)
        payment.extract_multiple_deposit_internal_transactions()
        serializer = self.get_serializer(payment)
        return Response(serializer.data)


class SupportWithdrawalViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Withdrawal.objects.all()
    serializer_class = SupportWithdrawalSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__shop": ["exact"],
        "reference": ["icontains"],
        "address": ["icontains"],
        "status": ["exact"],
        "type": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        url_path="manual-withdraw",
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        serializer_class=SupportManualWithdrawalSerializer,
    )
    def manual_withdraw(self, request: Request, pk) -> Response:
        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)

        serializer = SupportManualWithdrawalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        transaction = withdraw.manual_withdraw(validated_data["tx_hash"])
        if not transaction:
            return Response(status=status.HTTP_404_NOT_FOUND)

        result_serializer = SupportManualWithdrawalSerializer(instance=transaction)
        return Response(data=result_serializer.data, status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SupportAcceptWithdrawalSerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="accept-withdraw",
    )
    def accept_withdraw(self, request: Request, pk=None) -> Response:
        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)

        if withdraw.type != Withdrawal.Type.WITHDRAW:
            raise ValidationError("Withdrawal type is invalid!")

        serializer = SupportAcceptWithdrawalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        try:
            withdraw.accept(
                hot_wallet_address=validated_data["address"],
                hot_wallet_pk=validated_data["private_key"],
            )
            return Response(status=status.HTTP_202_ACCEPTED)
        except Exception as e:
            raise ValidationError(str(e))

    @action(
        methods=["post"],
        detail=True,
        url_path="extract",
    )
    def extract(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)
        try:
            withdraw.extract_transaction(is_manual=False)
            serializer = self.get_serializer(withdraw)
            return Response(serializer.data, status=HTTP_200_OK)
        except Exception as e:
            return Response(str(e))

    @action(
        methods=["post"],
        detail=True,
        url_path="extract-internal-transaction",
    )
    def extract_internal_transaction(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)
        try:
            withdraw.extract_internal_transaction()
            serializer = self.get_serializer(withdraw)
            return Response(serializer.data, status=HTTP_200_OK)
        except Exception as e:
            return Response(str(e))


class SupportConversionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Conversion.objects.all()
    serializer_class = SupportConversionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__shop": ["exact"],
        "status": ["exact"],
        "type": ["exact"],
        "currency__coin__code": ["exact"],
        "destination_currency__coin__code": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        serializer_class=SupportAcceptConversionSerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="accept",
    )
    def accept(self, request: Request, pk=None) -> Response:
        conversion = self.get_object()
        if conversion.type != Conversion.Type.MANUAL_CONVERT:
            raise ValidationError("Conversion type is invalid!")

        serializer = SupportAcceptConversionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        try:
            conversion.accept(
                hot_wallet_address=validated_data["address"],
                hot_wallet_pk=validated_data["private_key"],
            )
            return Response(status=status.HTTP_202_ACCEPTED)
        except Exception as e:
            raise ValidationError(str(e))

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="convert",
    )
    def convert(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        conversion = self.get_object()
        try:
            conversion.convert()
            return Response(status=status.HTTP_202_ACCEPTED)
        except InsufficientNativeCurrency as e:
            raise ValidationError(str(e))

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="binance-withdraw",
    )
    def binance_withdraw(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        conversion = self.get_object()
        try:
            conversion.binance_withdraw()
            return Response(status=status.HTTP_202_ACCEPTED)
        except InsufficientNativeCurrency as e:
            raise ValidationError(str(e))

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_path="verify-binance-withdraw",
    )
    def verify_binance_withdraw(self, request: Request, pk=None) -> Response:
        _ = request
        del request

        conversion = self.get_object()
        try:
            conversion.verify_binance_withdraw()
            return Response(status=status.HTTP_202_ACCEPTED)
        except InsufficientNativeCurrency as e:
            raise ValidationError(str(e))


class SupportTransactionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Transaction.objects.all()
    serializer_class = SupportTransactionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "block_date": ["gt", "lt"],
        "transaction_request__preliminary_transaction__shop": ["exact"],
        "transaction_hash": ["exact"],
        "type": ["exact"],
    }
    ordering_fields = ["created_at"]


class SupportNetworkViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Network.objects.all()
    serializer_class = SupportNetworkSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["name"]

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            AllowedIpList,
        ],
        url_name="buy",
        serializer_class=SupportBuyNetworkSerializer,
    )
    def buy(self, request: Request, pk=None) -> Response:
        network: Network = get_object_or_404(Network, pk=pk)

        serializer = SupportBuyNetworkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        network.buy(
            amount=validated_data["amount"],
            hot_wallet_address=validated_data["hot_wallet_address"],
            hot_wallet_pk=validated_data["hot_wallet_pk"],
            user_id=request.user.id,
        )
        return Response(
            data={"message": "This request has been enqueued in process queue."},
            status=HTTP_200_OK,
        )


class SupportCurrencyViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Currency.objects.all()
    serializer_class = SupportCurrencySerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "name": ["icontains"],
        "coin": ["exact"],
        "coin__code": ["icontains"],
        "network": ["exact"],
        "fee": ["gt", "lt"],
        "disable": ["exact"],
        "popular": ["exact"],
        "stable": ["exact"],
    }
    ordering_fields = ["created_at"]

# endregion
