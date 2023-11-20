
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
)

from backend.srvs.gateway.core.exceptions import (
    CurrencyDoesNotExist,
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
    Session,
    ShopCurrency,
    Subscription,
    SubscriptionCustomer,
    Transaction,
    Withdrawal,
)
from backend.srvs.gateway.core.settings import (
    CRYPTO_MAX_DIGITS,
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

    class Meta:
        model = Invoice
        fields = [
            "id",
            "reference",
            "order_id",
            "order_description",
            "amount",
            "currency",
        ]


class WithOTPSerializer(ModelSerializer):
    token: CharField = CharField(write_only=True, required=False)

    class Meta:
        fields = ["token"]

    def save(self, **kwargs):
        if "token" in self.validated_data:
            self.validated_data.pop("token")
        super().save(**kwargs)


class BasePublicShopCurrencySerializer(BaseSerializer):
    currency_id = ReadOnlyField(source="currency.id")
    coin_name = ReadOnlyField(source="currency.coin.name")
    currency_name = ReadOnlyField(source="currency.name")
    name = CharField(source="currency.name")
    currency_popular = CharField(source="currency.popular", read_only=True)
    currency_stable = CharField(source="currency.stable", read_only=True)

    class Meta:
        model = ShopCurrency
        fields = [
            "currency_id",
            "coin_name",
            "currency_name",
            "name",
            "active",
            "currency_popular",
            "currency_stable",

        ]


class BasePublicShopInfoSerializer(ModelSerializer):
    shop_name: CharField = CharField(
        source="shop.name",
        read_only=True,
    )
    shop_active: BooleanField = BooleanField(
        source="shop.active",
        read_only=True,
    )
    shop_currencies = BasePublicShopCurrencySerializer(source="shop.shopcurrency_set", many=True, read_only=True)

    class Meta(BaseInvoiceSerializer.Meta):
        fields = [
            "shop_name",
            "shop_active",
            "shop_currencies",
        ]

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
        ]


class ConversionSerializer(BaseSerializer):
    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "currency",
            "converted",
            "converted_amount",
            "binance_withdraw_id",
            "destination_currency",
            "transfer_transaction",
            "amount",
            "status",
            "fee",
            "commission",
            "type",
        ]


class TransactionSerializer(BaseSerializer):
    payment: UUIDField = UUIDField(source="transaction_request.payment.pk", read_only=True)

    class Meta:
        model = Transaction
        fields = [
            *BaseSerializer.Meta.fields,
            "payment",
            "transaction_hash",
            "sender",
            "receiver",
            "amount",
            "currency",
            "block_date",
            "type",
            "height",
            "fee",
        ]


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

    def validate_externalUserId(self, value: str) -> str:
        return "".join(value.split("_")[:-1])


class WithdrawalUpdateTransactionHashSerializer(Serializer):
    transaction_hash: CharField = CharField(required=True)


class ConversionUpdateConvertedSerializer(Serializer):
    converted_amount: FloatField = FloatField(required=True)


class ConversionUpdateTransferTransactionSerializer(Serializer):
    transfer_id: UUIDField = UUIDField(required=True)


class ConversionUpdateBinanceWithdrawIdSerializer(Serializer):
    binance_withdraw_id: CharField = CharField(required=True)


class CreateBinanceWithdrawSerializer(Serializer):
    receiver: CharField = CharField(required=True)
    amount: FloatField = FloatField(required=True)
    coin: CharField = CharField(required=True)
    sender: CharField = CharField(required=True)
    hash: CharField = CharField(required=True)
    time: CharField = CharField(required=True)
    network: CharField = CharField(required=True)
    fee: FloatField = FloatField(required=True, allow_null=True)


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
    payment: UUIDField = UUIDField(source="transaction_request.payment.pk", read_only=True)
    transaction_hash: CharField = CharField(read_only=True)
    height: IntegerField = IntegerField(read_only=True)
    type: IntegerField = IntegerField(read_only=True)
    block_date: DateTimeField = DateTimeField(read_only=True)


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

# region public serializers
class PublicInvoiceSerializer(BaseInvoiceSerializer, BasePublicShopInfoSerializer):
    class Meta(BaseInvoiceSerializer.Meta):
        fields = [
            *BaseInvoiceSerializer.Meta.fields,
            *BasePublicShopInfoSerializer.Meta.fields,
        ]


class PublicInvoiceGeneratePaymentSerializer(BaseSerializer):
    currency: CharField = CharField(source="currency.name", required=True)

    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(source="currency.coin.code", read_only=True)
    network_name: CharField = CharField(source="currency.network.name", read_only=True)
    amount: DecimalField = DecimalField(
        source="standard_amount",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "id",
            "address",
            "reference",
            "currency",
            "order_id",
            "order_description",
            "status",
            "coin_code",
            "network_name",
            "amount",
            "fee",
            "due_date",
        ]

    def create(self, validated_data):
        invoice = self.context["invoice"]

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["preliminary_transaction"] = invoice
        validated_data["currency"] = currency
        validated_data["type"] = Payment.Type.INVOICE_PAYMENT

        return super().create(validated_data)


class PublicGenerateDonationPayment(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(source="currency.coin.code", read_only=True)
    network_name: CharField = CharField(source="currency.network.name", read_only=True)
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    due_date: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "id",
            "address",
            "reference",
            "currency",
            "donation_name",
            "donation_email",
            "donation_phone",
            "donation_social_link",
            "status",
            "coin_code",
            "network_name",
            "amount",
            "fee",
            "due_date",
        ]

    def create(self, validated_data):
        donation = self.context["donation"]
        validated_data["preliminary_transaction"] = donation

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals

        validated_data["type"] = Payment.Type.DONATION_PAYMENT

        return super().create(validated_data)


class PublicGeneratePosPayment(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)

    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    standard_amount: DecimalField = DecimalField(
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    due_date: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "id",
            "address",
            "currency",
            "reference",
            "status",
            "amount",
            "standard_amount",
            "fee",
            "due_date",
        ]

    def create(self, validated_data):
        pos_link = self.context["pos_link"]
        validated_data["preliminary_transaction"] = pos_link

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals

        validated_data["type"] = Payment.Type.POS_PAYMENT

        return super().create(validated_data)


class PublicGenerateSubscriptionCustomerPayment(BaseSerializer):
    amount: FloatField = FloatField(
        source="standard_amount",
        read_only=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin: CharField = CharField(source="currency.coin.code", read_only=True)
    network: CharField = CharField(source="currency.network.name", read_only=True)
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    email: CharField = CharField(source="subscription_customer.email", read_only=True)
    subscription: UUIDField = UUIDField(source="subscription_customer.subscription.id", read_only=True)

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "id",
            "address",
            "reference",
            "status",
            "coin",
            "network",
            "currency",
            "amount",
            "fee",
            "email",
            "subscription",
        ]

    def create(self, validated_data):
        subscription_customer = self.context["subscription_customer"]
        validated_data["preliminary_transaction"] = subscription_customer

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        validated_data["preliminary_transaction"] = subscription_customer.subscription
        validated_data["subscription_customer"] = subscription_customer

        validated_data["type"] = Payment.Type.SUBSCRIBE_PAYMENT
        return super().create(validated_data)


class PublicPaymentSerializer(BaseSerializer):
    reference: CharField = CharField()
    shop_name: CharField = CharField(
        source="preliminary.shop.name",
        read_only=True,
    )
    order_id: CharField = CharField()
    order_description: CharField = CharField()
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        source="standard_amount",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)
    address: CharField = CharField(source="wallet.address")

    class Meta:
        model = Payment
        fields = [
            "id",
            "address",
            "reference",
            "shop_name",
            "order_id",
            "order_description",
            "status",
            "amount",
            "currency",
            "due_date",
        ]


class PublicDonationLinkSerializer(BaseSerializer, BasePublicShopInfoSerializer):
    class Meta:
        model = DonationLink
        fields = [
            *BaseSerializer.Meta.fields,
            *BasePublicShopInfoSerializer.Meta.fields,
            "slug",
            "require_email",
            "show_email",
            "require_phone",
            "show_phone",
            "require_name",
            "show_name",
            "require_social_link",
            "show_social_link",
        ]


class PublicPosLinkSerializer(BaseSerializer, BasePublicShopInfoSerializer):
    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            *BasePublicShopInfoSerializer.Meta.fields,
            "shop",
            "slug",
        ]


class PublicSubscriptionSerializer(BasePublicShopInfoSerializer):
    amount: DecimalField = DecimalField(
        source="standard_amount",
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            *BasePublicShopInfoSerializer.Meta.fields,
            "amount",
            "currency",
        ]


class PublicSubscriptionCustomerSerializer(BaseSerializer):
    shop_name: CharField = CharField(
        source="subscription.shop.name",
        read_only=True,
    )
    shop_active: BooleanField = BooleanField(
        source="shop.active",
        read_only=True,
    )
    shop_currencies = BasePublicShopCurrencySerializer(
        source="shop.shopcurrency_set",
        many=True,
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(
        source="currency.name",
        required=True,
    )

    class Meta:
        model = SubscriptionCustomer
        fields = [
            *BaseSerializer.Meta.fields,
            "shop_name",
            "shop_active",
            "shop_currencies",
            "amount",
            "currency",
            "email",
        ]


# endregion

