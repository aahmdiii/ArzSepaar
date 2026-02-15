from rest_framework.fields import (
    BooleanField,
    CharField,
    DateTimeField,
    DecimalField,
    DictField,
    FloatField,
    IntegerField,
    ReadOnlyField,
    UUIDField,
)
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
    RelatedField,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Block,
    Coin,
    Conversion,
    Currency,
    Hook,
    Invoice,
    Network,
    Payment,
    Session,
    Transaction,
    Withdrawal, TransactionRequest,
)
from backend.srvs.gateway.core.settings import (
    CRYPTO_MAX_DIGITS,
    CRYSTAL_RISK_DECIMAL,
    ROUND_DECIMAL,
)


# region basic serializers


class EmptySerializer(Serializer):
    pass


class BaseSerializer(ModelSerializer):
    created_at: DateTimeField = DateTimeField(read_only=True)
    modified_at: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        fields = [
            "id",
            "created_at",
            "modified_at",
        ]


class BaseInvoiceSerializer(BaseSerializer):
    id: UUIDField = UUIDField(read_only=True)
    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    amount: DecimalField = DecimalField(
        source="standard_amount",
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    currency: CharField = CharField(source="currency.name")
    network_name = ReadOnlyField(source="currency.network.name")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")

    class Meta:
        model = Invoice
        fields = [
            "id",
            "reference",
            "order_id",
            "order_description",
            "amount",
            "currency",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
        ]


class WithOTPSerializer(ModelSerializer):
    token: CharField = CharField(write_only=True, required=False)

    class Meta:
        fields = ["token"]

    def save(self: Self, **kwargs):
        if "token" in self.validated_data:
            self.validated_data.pop("token")
        super().save(**kwargs)


class SessionSerializer(ModelSerializer):
    class Meta:
        model = Session
        fields = [
            "id",
            "created_at",
            "ip_address",
            "user",
        ]


# endregion


# region private serializers


class NetworkSerializer(BaseSerializer):
    network_code: CharField = CharField(source="native_coin.code")

    class Meta:
        model = Network
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "network_code",
        ]


class CoinSerializer(BaseSerializer):
    class Meta:
        model = Coin
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "code",
            "price",
            "fluctuate",
            "decimals",
        ]


class CurrencySerializer(ModelSerializer):
    coin_code: CharField = CharField(source="coin.code")
    network_name: CharField = CharField(
        source="network.name",
        allow_null=True,
    )
    native_coin: CharField = CharField(
        source="network.native_coin.code",
        allow_null=True,
    )

    class Meta:
        model = Currency
        fields = [
            "id",
            "name",
            "coin",
            "coin_code",
            "network",
            "fee",
            "disable",
            "popular",
            "stable",
            "network_name",
            "native_coin",
        ]


class InvoiceSerializer(BaseSerializer):
    class Meta:
        model = Invoice
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "amount",
            "method",
            "order_description",
            "currency",
        ]


class PaymentSerializer(BaseSerializer):
    coin_code: CharField = CharField(source="currency.coin.code")
    currency_name: CharField = CharField(source="currency.name")
    received_amount: DecimalField = DecimalField(
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    address = CharField(source="wallet.address")
    private_key = CharField(source="wallet.private_key")
    due_date: DateTimeField = DateTimeField(source="standard_due_date", read_only=True)

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "currency",
            "amount",
            "received_amount",
            "address",
            "private_key",
            "expired_at",
            "due_date",
            "fee",
            "rate",
            "fixed_rate",
            "fee_paid_by_user",
            "coin_code",
            "currency_name",
            "success_url",
            "cancel_url",
        ]
        read_only_fields = [
            "success_url",
            "cancel_url",
        ]


class ConversionSerializer(BaseSerializer):
    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "currency",
            "converted",
            "converted_amount",
            "htx_withdraw_id",
            "destination_currency",
            "transfer_transaction",
            "amount",
            "status",
            "fee",
            "commission",
            "type",
        ]


class TransactionSerializer(BaseSerializer):
    payment: UUIDField = UUIDField(
        source="transaction_request.payment.pk",
        allow_null=True,
        required=False,
    )
    withdrawal: UUIDField = UUIDField(
        source="transaction_request.withdrawal.pk",
        allow_null=True,
        required=False,
    )
    currency_symbol: CharField = CharField(write_only=True, allow_null=True, required=False)
    network_name: CharField = CharField(write_only=True, allow_null=True, required=False)
    currency: UUIDField = UUIDField(
        allow_null=True,
        required=False
    )

    class Meta:
        model = Transaction
        fields = [
            *BaseSerializer.Meta.fields,
            "payment",
            "withdrawal",
            "transaction_hash",
            "sender",
            "receiver",
            "amount",
            "currency",
            "currency_symbol",
            "network_name",
            "block_date",
            "type",
            "height",
            "fee",
        ]

    def create(self: Self, validated_data):
        if "payment" in validated_data["transaction_request"] and validated_data["transaction_request"]["payment"] is not None and validated_data["transaction_request"]["payment"]["pk"] is not None:
            validated_data["transaction_request"] = Payment.objects.get(
                pk=validated_data["transaction_request"]["payment"]["pk"],
            )
        elif "withdrawal" in validated_data["transaction_request"] and validated_data["transaction_request"]["withdrawal"] is not None and validated_data["transaction_request"]["withdrawal"]["pk"] is not None:
            validated_data["transaction_request"] = Withdrawal.objects.get(
                pk=validated_data["transaction_request"]["withdrawal"]["pk"],
            )

        if "currency" not in validated_data or validated_data["currency"] is None:
            currency_symbol = validated_data.pop("currency_symbol")
            network_name = validated_data.pop("network_name")
            validated_data["currency"] = Currency.objects.get(
                coin__code=currency_symbol,
                network__native_coin__code=network_name
            )
        else:
            validated_data["currency"] = Currency.objects.get(
                pk=validated_data["currency"],
            )

        if "currency_symbol" in validated_data:
            _ = validated_data.pop("currency_symbol")
        return super().create(validated_data)


class WithdrawalSerializer(BaseSerializer):
    shop: UUIDField = UUIDField(source="preliminary_transaction.shop")

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "currency",
            "amount",
            "address",
            "status",
            "note",
        ]


class BlockSerializer(BaseSerializer):
    class Meta:
        model = Block
        fields = [
            *BaseSerializer.Meta.fields,
            "date",
            "height",
            "network",
        ]


class UserUpdateKYCStateSerializer(Serializer):
    applicantId: CharField = CharField(required=True)
    type: CharField = CharField(required=True)
    externalUserId: CharField = CharField()
    reviewStatus: CharField = CharField(required=True)
    levelName: CharField = CharField(required=True)
    reviewResult: DictField = DictField(required=False)


class FiatPaymentUpdateStatusSerializer(Serializer):
    orderId: CharField = CharField()
    status: CharField = CharField()
    externalOrderId: CharField = CharField()
    currencyFrom: CharField = CharField()
    currencyTo: CharField = CharField()
    amountFrom: CharField = CharField()
    createdAt: CharField = CharField()
    payinAmount: CharField = CharField(
        required=False,
        allow_null=True,
    )
    payoutAmount: CharField = CharField(
        required=False,
        allow_null=True,
    )
    payinCurrency: CharField = CharField(required=False, allow_null=True)
    payoutCurrency: CharField = CharField(required=False, allow_null=True)
    redirectUrl: CharField = CharField(required=False, allow_null=True)
    providerCode: CharField = CharField(required=False, allow_null=True)
    paymentMethod: CharField = CharField(required=False, allow_null=True)
    country: CharField = CharField(required=False, allow_null=True)
    state: CharField = CharField(required=False, allow_null=True)
    walletAddress: CharField = CharField(required=False, allow_null=True)
    walletExtraId: CharField = CharField(required=False, allow_null=True)


class UserUpdateChatIdSerializer(Serializer):
    chat_id: CharField = CharField(required=True)


class WithdrawalUpdateTransactionHashSerializer(Serializer):
    transaction_hash: CharField = CharField(required=True)


class ConversionUpdateConvertedSerializer(Serializer):
    converted_amount: FloatField = FloatField(required=True)


class ConversionUpdateTransferTransactionSerializer(Serializer):
    transfer_id: UUIDField = UUIDField(required=True)


class ConversionUpdateHTXWithdrawIdSerializer(Serializer):
    htx_withdraw_id: CharField = CharField(required=True)


class CreateHTXWithdrawSerializer(Serializer):
    hash: CharField = CharField(required=True)


class CreateConversionTransferSerializer(Serializer):
    # shared
    sender: CharField = CharField(required=True)
    receiver: CharField = CharField(required=True)
    amount: FloatField = FloatField(required=True)
    currency: CharField = CharField(required=True)
    fee: FloatField = IntegerField(default=0, allow_null=True)

    # input
    hash: CharField = CharField(write_only=True)
    time: IntegerField = IntegerField(required=True, write_only=True)

    # output
    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    modified_at: DateTimeField = DateTimeField(read_only=True)
    payment: UUIDField = UUIDField(
        source="transaction_request.payment.pk",
        read_only=True,
    )
    transaction_hash: CharField = CharField(read_only=True)
    height: IntegerField = IntegerField(read_only=True)
    type: CharField = CharField(read_only=True)
    block_date: DateTimeField = DateTimeField(read_only=True)


class TransactionKYTSerializer(Serializer):
    tx_hash: CharField = CharField()
    kyt_status: CharField = CharField()
    kyt_riskscore: IntegerField = IntegerField(
        required=False,
        allow_null=True,
        max_value=CRYSTAL_RISK_DECIMAL,
        min_value=0,
    )


class HookSerializer(BaseSerializer):
    class Meta:
        model = Hook
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "webhook_url",
            "status",
            "payload",
        ]

# endregion
