import logging
from uuid import (
    UUID,
)

from backend.libs.coinmarketcap import (
    CoinMarketCapAdapter,
)
from backend.libs.livecoinwatch import (
    LiveCoinWatchAdapter,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)
from django.shortcuts import (
    get_object_or_404,
)
from django.utils import (
    timezone,
)
from django_filters.rest_framework import (
    DjangoFilterBackend,
)
from rest_framework import (
    status,
)
from rest_framework.decorators import (
    action,
)
from rest_framework.request import (
    Request,
)
from rest_framework.response import (
    Response,
)
from rest_framework.status import (
    HTTP_204_NO_CONTENT,
)
from rest_framework.viewsets import (
    GenericViewSet,
    ModelViewSet,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.changelly import (
    changelly,
)
from backend.srvs.gateway.core.models import (
    Block,
    Coin,
    Conversion,
    Currency,
    FiatPayment,
    Hook,
    Invoice,
    Network,
    Payment,
    SubscriptionCustomer,
    Transaction,
    User,
    Withdrawal,
)
from backend.srvs.gateway.core.serializers import (
    BlockSerializer,
    CoinSerializer,
    ConversionSerializer,
    ConversionUpdateConvertedSerializer,
    ConversionUpdateHTXWithdrawIdSerializer,
    ConversionUpdateTransferTransactionSerializer,
    CreateConversionTransferSerializer,
    CreateHTXWithdrawSerializer,
    CurrencySerializer,
    EmptySerializer,
    FiatPaymentUpdateStatusSerializer,
    HookSerializer,
    InvoiceSerializer,
    NetworkSerializer,
    PaymentSerializer,
    TransactionKYTSerializer,
    TransactionSerializer,
    UserUpdateChatIdSerializer,
    UserUpdateKYCStateSerializer,
    WithdrawalSerializer,
    WithdrawalUpdateTransactionHashSerializer,
)
from backend.srvs.gateway.core.settings import (
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
    CRYSTAL_RISK_DECIMAL,
    LIVE_COIN_WATCH_API_KEY,
    LIVE_COIN_WATCH_API_URL,
    PRICE_DECIMALS,
    RABBIT_URL,
    WITHDRAW_RABBIT_QUEUE,
)
from backend.types import (
    CrystalResponseStatus,
)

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
live_coin_watch = LiveCoinWatchAdapter(
    api_url=LIVE_COIN_WATCH_API_URL,
    api_key=LIVE_COIN_WATCH_API_KEY,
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
    def update_balances(self: Self, request: Request) -> Response:
        _ = request
        del request

        networks: list[Network] = Network.objects.all()
        for network in networks:
            if not Currency.objects.filter(
                network=network,
                disable=False,
            ).exists():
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
    def update_prices(self: Self, request: Request) -> Response:
        _ = request
        del request

        coins = Coin.objects.filter(currencies__disable=False)
        for coin in coins:
            price: int | None = None
            try:
                price: int = coin_market_cap.get_currency_price(coin.code)
            except Exception as e:
                logging.warning(e)

            # if CoinMarketCap couldn't handle price retrieval we will get it from LiveCoinWatch
            if price is None:
                try:
                    price: int = live_coin_watch.get_currency_price(coin.code)
                except Exception as e:
                    logging.warning(e)

            # if price is still None, it couldn't get it from LiveCoinWatch neither
            # so we don't save it
            if price is not None:
                coin.price = price
                coin.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


class SubscriptionCustomerViewSet(ModelViewSet):
    queryset = SubscriptionCustomer.objects.all()
    serializer_class = EmptySerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="send-email",
    )
    def send_email(self: Self, request: Request) -> Response:
        _ = request
        del request

        SubscriptionCustomer.objects.send_emails()

        return Response(status=status.HTTP_204_NO_CONTENT)


class InvoiceViewSet(ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer


class CurrencyViewSet(ModelViewSet):
    queryset = Currency.objects.filter(
        network__isnull=False,
    ).select_related("network__native_coin")
    serializer_class = CurrencySerializer

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-fees",
    )
    def update_fees(self: Self, request: Request) -> Response:
        _ = request
        del request

        currencies = Currency.objects.filter(disable=False, fiat=False)
        for currency in currencies:
            blockchain = currency.blockchain_client
            try:
                fee_amount = blockchain.get_fee(currency.name.upper())
                currency.fee = fee_amount
                currency.save()
            except Exception as e:
                logging.warning(e)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=EmptySerializer,
        url_path="update-fiat-availability",
    )
    def update_fiat_availability(self: Self, request: Request) -> Response:
        _ = request
        del request

        try:
            Currency.objects.update_fiat_availability_for_payment()
        except Exception as e:
            logging.warning(e)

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
    def update_expired_date(self: Self, request: Request) -> Response:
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
    def collect_or_delegate(self: Self, request: Request, pk=None) -> Response:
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
    def collect(self: Self, request: Request, pk=None) -> Response:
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
    def reclaim(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = Payment.objects.get(pk=pk)
        payment.reclaim()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FiatPaymentViewSet(GenericViewSet):
    queryset = User.objects.all()

    @action(
        methods=["post"],
        detail=False,
        url_path="update-status",
        serializer_class=FiatPaymentUpdateStatusSerializer,
    )
    def update_status(self: Self, request: Request) -> Response:
        serializer = FiatPaymentUpdateStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        instance: FiatPayment = get_object_or_404(
            FiatPayment,
            pk=validated_data["externalOrderId"],
        )

        parsed_data = changelly.parse_webhook(validated_data)

        instance.extract_external_status(parsed_data)

        return Response(status=HTTP_204_NO_CONTENT)


class ConversionViewSet(ModelViewSet):
    queryset = Conversion.objects.all()
    serializer_class = ConversionSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=ConversionUpdateTransferTransactionSerializer,
        url_path="convert",
    )
    def convert(self: Self, request: Request, pk=None) -> Response:
        serializer = ConversionUpdateTransferTransactionSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)

        transfer_transaction = get_object_or_404(
            Transaction,
            pk=validated_data["transfer_id"],
        )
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
    def update_converted(self: Self, request: Request, pk=None) -> Response:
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
        serializer_class=ConversionUpdateHTXWithdrawIdSerializer,
        url_path="update-htx-withdraw-id-and-verify",
    )
    def update_htx_withdraw_id_and_verify(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        serializer = ConversionUpdateHTXWithdrawIdSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.htx_withdraw_id = validated_data["htx_withdraw_id"]
        conversion.save()

        conversion.verify_htx_withdraw()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=CreateHTXWithdrawSerializer,
        url_path="create-htx-withdraw",
    )
    def create_htx_withdraw(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        serializer = CreateHTXWithdrawSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.create_htx_withdraw(hash=validated_data["hash"])
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=CreateConversionTransferSerializer,
        url_path="create-conversion-transfer",
    )
    def create_conversion_transfer(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        serializer = CreateConversionTransferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        conversion: Conversion = get_object_or_404(Conversion, pk=pk)

        transaction: Transaction = Transaction.objects.filter(
            transaction_hash=validated_data["hash"],
        ).first()
        if not transaction:
            transaction = conversion.create_transfer(
                receiver=validated_data["receiver"],
                amount=validated_data["amount"],
                currency=validated_data["currency"],
                sender=validated_data["sender"],
                hash_=validated_data["hash"],
                time=validated_data["time"],
                fee=validated_data["fee"],
            )

        result_serializer = CreateConversionTransferSerializer(
            instance=transaction,
        )
        return Response(
            status=status.HTTP_201_CREATED,
            data=result_serializer.data,
        )

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="htx-withdraw",
    )
    def htx_withdraw(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        conversion: Conversion = Conversion.objects.get(pk=pk)
        conversion.htx_withdraw()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="mark-conversion-failed",
    )
    def mark_conversion_failed(self, request: Request, pk=None) -> Response:
        _ = request
        del request
        conversion: Conversion = get_object_or_404(Conversion, pk=pk)
        conversion.fail()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="mark-conversion-pending",
    )
    def mark_conversion_pending(self, request: Request, pk=None) -> Response:
        _ = request
        del request
        conversion: Conversion = get_object_or_404(Conversion, pk=pk)
        conversion.pending()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TransactionViewSet(ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=TransactionKYTSerializer,
        url_path="update-kyt",
    )
    def update_kyt(self: Self, request: Request, pk: UUID | None = None) -> Response:
        _ = request
        del request

        transaction: Transaction = Transaction.objects.get(pk=pk)

        serializer = TransactionKYTSerializer(data=self.request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        kyt_status = data["kyt_status"]
        kyt_riskscore = data["kyt_riskscore"] / CRYSTAL_RISK_DECIMAL

        match kyt_status:
            case CrystalResponseStatus.READY:
                transaction.kyt_risk_score = kyt_riskscore
            case CrystalResponseStatus.FAILED:
                transaction.kyt_rejected_at = timezone.now()

        transaction.save()

        return Response(status=status.HTTP_204_NO_CONTENT)


class WithdrawalViewSet(ModelViewSet):
    queryset = Withdrawal.objects.all()
    serializer_class = WithdrawalSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=WithdrawalUpdateTransactionHashSerializer,
        url_path="update-withdrawal-tx-hash",
    )
    def update_withdrawal_tx_hash(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        withdrawal: Withdrawal = get_object_or_404(Withdrawal, pk=pk)

        serializer = WithdrawalUpdateTransactionHashSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        withdrawal.set_tx_hash(validated_data["transaction_hash"])

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="mark-withdrawal-failed",
    )
    def mark_withdrawal_failed(self, request: Request, pk=None) -> Response:
        _ = request
        del request
        withdrawal: Withdrawal = get_object_or_404(Withdrawal, pk=pk)
        withdrawal.fail()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="mark-withdrawal-pending",
    )
    def mark_withdrawal_pending(self, request: Request, pk=None) -> Response:
        _ = request
        del request
        withdrawal: Withdrawal = get_object_or_404(Withdrawal, pk=pk)
        withdrawal.pending()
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
    def update_kyc_state(self: Self, request: Request) -> Response:
        serializer = UserUpdateKYCStateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        user: User = get_object_or_404(
            User,
            email=validated_data["externalUserId"],
        )
        user.update_kyc_state(validated_data)

        return Response(status=HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        url_path="update-user-chatid",
        serializer_class=UserUpdateChatIdSerializer,
    )
    def update_user_chatid(self: Self, request: Request, pk=None) -> Response:
        serializer = UserUpdateChatIdSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        user: User = get_object_or_404(User, pk=pk)
        user.telegram_chat_id = validated_data["chat_id"]
        user.save()

        return Response(status=HTTP_204_NO_CONTENT)


class HookViewSet(ModelViewSet):
    queryset = Hook.objects.all()
    serializer_class = HookSerializer


# endregion
