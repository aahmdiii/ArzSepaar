import decimal

from django.contrib.auth.models import Group
from django.shortcuts import get_object_or_404
from phonenumber_field.serializerfields import PhoneNumberField
from rest_framework.fields import (
    BooleanField,
    CharField,
    DateTimeField,
    DecimalField,
    DictField,
    EmailField,
    FloatField,
    HiddenField,
    IntegerField,
    ReadOnlyField,
    RegexField,
    SerializerMethodField,
    SlugField,
    URLField,
    UUIDField,
)
from rest_framework.relations import PrimaryKeyRelatedField
from rest_framework.serializers import (
    CurrentUserDefault,
    ModelSerializer,
    Serializer,
)
from rest_framework.validators import UniqueValidator

from backend.srvs.gateway.api.models import (
    Block,
    Coin,
    Conversion,
    Currency,
    DonationLink,
    Hook,
    Invoice,
    Member,
    Network,
    Payment,
    PosLink,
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
from backend.srvs.gateway.api.settings import (
    CRYPTO_MAX_DIGITS,
    PERCENTAGE_DECIMAL_PLACES,
    PERCENTAGE_MAX_DIGITS,
    PRICE_MAX_DIGITS,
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


class BaseInvoiceSerializer(Serializer):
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


class WithOTPSerializer(ModelSerializer):
    token: CharField = CharField(write_only=True, required=False)

    class Meta:
        fields = ["token"]

    def save(self, **kwargs):
        if "token" in self.validated_data:
            self.validated_data.pop("token")
        super().save(**kwargs)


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


class HookSerializer(ModelSerializer):
    class Meta:
        model = Hook
        fields = [
            "shop",
            "webhook_url",
            "status",
            "payload",
        ]
        read_only_fields = [
            *BaseSerializer.Meta.fields,
        ]


# endregion


# region support serializers


class SupportGroupSerializer(Serializer):
    name: CharField = CharField()


class SupportUserGroupSerializer(ModelSerializer):
    class Meta:
        model = Group
        fields = [
            "name",
        ]


class SupportUserSerializer(ModelSerializer):
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    invitee: CharField = CharField(
        source="referral_link.shop.owner",
        read_only=True,
        default=None,
    )
    id: UUIDField = UUIDField(read_only=True)
    last_login_ip: CharField = CharField(read_only=True, default=None)
    date_joined: DateTimeField = DateTimeField(read_only=True)
    last_login: DateTimeField = DateTimeField(read_only=True)
    groups: SupportUserGroupSerializer = SupportUserGroupSerializer(allow_null=True, many=True)

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "is_active",
            "company",
            "status",
            "invitee",
            "last_login_ip",
            "date_joined",
            "last_login",
            "groups",
        ]


class SupportShopSerializer(BaseSerializer):
    auto_convert_currency = CharField(
        source="auto_convert_currency.name",
        read_only=True,
    )
    owner_email: CharField = CharField(source="owner.email", read_only=True)

    class Meta:
        model = Shop
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "owner",
            "owner_email",
            "active",
            "default",
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert",
        ]


class SupportShopSubResourceSerializer(ModelSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        validated_data["shop_id"] = shop_pk
        return super().create(validated_data)


class SupportShopTokenSerializer(SupportShopSubResourceSerializer):
    user_email: CharField = CharField(source="user.email", read_only=True)
    key: CharField = CharField(read_only=True)

    class Meta:
        model = ShopToken
        fields = [
            "key",
            "shop",
            "user",
            "user_email",
            "created",
        ]


class SupportShopIPSerializer(SupportShopSubResourceSerializer):

    class Meta:
        model = ShopIP
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "address",
            "status",
        ]


class SupportShopWalletSerializer(SupportShopSubResourceSerializer):

    class Meta:
        model = ShopWallet
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "address",
            "status",
        ]


class SupportReferralLinkSerializer(SupportShopSubResourceSerializer):
    earnings: DecimalField = DecimalField(max_digits=20, decimal_places=2, read_only=True)
    standard_page: CharField = CharField(read_only=True)
    slug: CharField = CharField(read_only=True)
    registrations_count: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = ReferralLink
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "shop",
            "standard_page",
            "slug",
            "visited_count",
            "registrations_count",
            "earnings",
        ]


class SupportAffiliateUserSerializer(SupportUserSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "username",
            "email",
            "is_active",
            "status",
            "last_login_ip",
            "date_joined",
            "last_login",
        ]


class SupportAffiliateStatsSerializer(Serializer):
    balance: FloatField = FloatField()
    total: FloatField = FloatField()
    expected: FloatField = FloatField()
    referral_count: IntegerField = IntegerField()
    referral_link: CharField = CharField()


class SupportShopCurrencySerializer(BaseSerializer):
    currency_id = ReadOnlyField(source="currency.id")
    coin_name = ReadOnlyField(source="currency.coin.name")
    currency_name = ReadOnlyField(source="currency.name")
    currency_popular = CharField(source="currency.popular", read_only=True)
    currency_stable = CharField(source="currency.stable", read_only=True)

    class Meta:
        model = ShopCurrency
        fields = [
            *BaseSerializer.Meta.fields,
            "currency_id",
            "coin_name",
            "currency_name",
            "currency_popular",
            "currency_stable",
            "shop",
            "active",
            "auto_convert",
            "fee_paid_by_user",
            "commission_paid_by_user",
        ]


class SupportInvoiceSerializer(BaseInvoiceSerializer):
    created_at: DateTimeField = DateTimeField(read_only=True)
    modified_at: DateTimeField = DateTimeField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    payment_address: CharField = CharField(read_only=True)
    payment_currency: CharField = CharField(
        read_only=True,
        source="payment_currency_name",
    )
    payment_amount: DecimalField = DecimalField(
        read_only=True,
        source="payment_standard_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    payment_received_amount: DecimalField = DecimalField(
        read_only=True,
        source="payment_standard_received_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    payment_outcome_amount: DecimalField = DecimalField(
        read_only=True,
        source="payment_standard_outcome_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    payment_fixed_rate: BooleanField = BooleanField(read_only=True)
    payment_fee_paid_by_user: BooleanField = BooleanField(read_only=True)
    payment_rate: DecimalField = DecimalField(
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    deposit_hash: CharField = CharField(read_only=True)
    deposit_block_date: DateTimeField = DateTimeField(read_only=True)


class SupportManualTransferPayment(Serializer):
    tx_hash: CharField = CharField(max_length=256, write_only=True)


class SupportAcceptConversionSerializer(Serializer):
    address: CharField = CharField(max_length=256, write_only=True)
    private_key: CharField = CharField(max_length=256, write_only=True)


class SupportManualWithdrawalSerializer(Serializer):
    tx_hash: CharField = CharField(max_length=256, write_only=True)

    payment: UUIDField = UUIDField(source="transaction_request.payment.pk", read_only=True)
    transaction_hash: CharField = CharField(read_only=True)
    sender: CharField = CharField(read_only=True)
    receiver: CharField = CharField(read_only=True)
    amount: DecimalField = DecimalField(
        source="standard_amount",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)
    block_date: DateTimeField = DateTimeField(read_only=True)
    height: IntegerField = IntegerField(read_only=True)
    type: IntegerField = IntegerField(read_only=True)
    fee: IntegerField = IntegerField(read_only=True)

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


class SupportAcceptWithdrawalSerializer(Serializer):
    address: CharField = CharField(max_length=256, write_only=True)
    private_key: CharField = CharField(max_length=256, write_only=True)


class SupportPaymentSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    status: CharField = CharField(source="standard_status", read_only=True)
    address: CharField = CharField(read_only=True)
    currency: CharField = CharField(source="currency.name", read_only=True)
    amount: DecimalField = DecimalField(
        source="standard_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    fixed_rate: BooleanField = BooleanField(read_only=True)
    fee_paid_by_user: BooleanField = BooleanField(read_only=True)
    commission_paid_by_user: BooleanField = BooleanField(read_only=True)
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    invoice_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    deposit_hash: CharField = CharField(read_only=True)
    deposit_block_date: DateTimeField = DateTimeField()
    type: CharField = CharField(
        source="get_type_display",
    )

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "preliminary_transaction",
            "shop",
            "reference",
            "order_id",
            "order_description",
            "type",
            "status",
            "address",
            "currency",
            "amount",
            "received_amount",
            "outcome_amount",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "rate",
            "invoice_reference",
            "invoice_currency",
            "invoice_amount",
            "deposit_hash",
            "deposit_block_date",
        ]


class SupportWithdrawalSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    currency_name: CharField = CharField(
        source="currency.name",
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_fee",
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_commission",
    )
    type: CharField = CharField(
        source="get_type_display",
    )

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "preliminary_transaction",
            "shop",
            "currency",
            "currency_name",
            "amount",
            "address",
            "type",
            "status",
            "note",
            "fee",
            "commission",
        ]


class SupportConversionSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    amount_from: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
    )
    currency_name_from: CharField = CharField(
        source="currency.name",
    )
    amount_to: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_converted_amount",
    )
    currency_name_to: CharField = CharField(
        source="destination_currency.name",
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    type: CharField = CharField(
        source="get_type_display",
    )

    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "preliminary_transaction",
            "amount_from",
            "currency_name_from",
            "amount_to",
            "currency_name_to",
            "type",
            "status",
        ]


class SupportTransactionSerializer(BaseSerializer):
    payment: UUIDField = UUIDField(source="transaction_request.payment.pk", read_only=True)
    currency: CharField = CharField(source="currency.coin.code", read_only=True)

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


class SupportNetworkSerializer(BaseSerializer):
    network_code: CharField = CharField(source="native_coin.code")
    balance: FloatField = FloatField(source="standard_balance")

    class Meta:
        model = Network
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "balance",
            "network_code",
        ]


class SupportBuyNetworkSerializer(Serializer):
    amount: FloatField = FloatField(
        min_value=0,
        max_value=1000,
    )
    hot_wallet_address: CharField = CharField()
    hot_wallet_pk: CharField = CharField()


class SupportCurrencySerializer(ModelSerializer):
    coin: CharField = CharField(source="coin.code", read_only=True)
    network: CharField = CharField(source="network.name", read_only=True)
    fee = DecimalField(
        source="original_fee",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=4,
        read_only=True,
    )
    price = DecimalField(
        source="coin.standard_price",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=4,
        read_only=True,
    )

    class Meta:
        model = Currency
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "coin",
            "network",
            "fee",
            "price",
            "disable",
            "popular",
            "stable",
        ]


class SupportPaymentPrivateKeySerializer(ModelSerializer):
    private_key = CharField(source="payment.wallet.private_key")

    class Meta:
        model = Payment
        fields = [
            "private_key",
        ]


# endregion


# region public serializers


class PublicShopCurrencySerializer(BaseSerializer):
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
            "currency_popular",
            "currency_stable",
        ]


class PublicInvoiceSerializer(BaseInvoiceSerializer):
    shop_name: CharField = CharField(
        source="shop.name",
        read_only=True,
    )
    shop_active: BooleanField = BooleanField(
        source="shop.active",
        read_only=True,
    )
    shop_currencies = SerializerMethodField()

    @staticmethod
    def get_shop_currencies(obj: Invoice):
        return PublicShopCurrencySerializer(obj.shop.shopcurrency_set.filter(active=True).all(), many=True).data


class PublicInvoiceGeneratePaymentSerializer(Serializer):
    currency: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Currency.objects.all(),
        write_only=True,
    )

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
            "id",
            "address",
            "reference",
            "order_id",
            "order_description",
            "status",
            "coin_code",
            "network_name",
            "amount",
            "fee",
            "due_date",
        ]


class PublicGenerateDonationPayment(Serializer):
    amount: DecimalField = DecimalField(
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
    )

    currency: CharField = CharField(default="USDTERC20", write_only=True)
    name: CharField = CharField(required=False, write_only=True)
    email: CharField = CharField(required=False, write_only=True)
    phone: CharField = CharField(required=False, write_only=True)
    social_link: CharField = CharField(required=False, write_only=True)

    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(source="currency.coin.code", read_only=True)
    network_name: CharField = CharField(source="currency.network.name", read_only=True)
    standard_amount: DecimalField = DecimalField(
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
            "id",
            "address",
            "reference",
            "order_id",
            "order_description",
            "status",
            "coin_code",
            "network_name",
            "amount",
            "standard_amount",
            "fee",
            "due_date",
        ]


class PublicGeneratePosPayment(Serializer):
    amount: DecimalField = DecimalField(
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        source="standard_amount",
    )

    currency: CharField = CharField(required=True, source="currency.name")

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
    address: CharField = CharField(source="wallet.address", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "address",
            "reference",
            "status",
            "amount",
            "fee",
            "due_date",
        ]


class PublicGenerateSubscriptionCustomerPayment(Serializer):
    amount: FloatField = FloatField(
        source="standard_amount",
        read_only=True,
    )
    currency: CharField = CharField(default="USDTERC20", source="currency.name")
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
    subscription: CharField = CharField(source="subscription_customer.subscription", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "address",
            "reference",
            "status",
            "coin",
            "network",
            "amount",
            "fee",
            "email",
            "subscription",
        ]


class PublicPaymentSerializer(BaseSerializer):
    reference: CharField = CharField()
    order_id: CharField = CharField()
    order_description: CharField = CharField()
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(source="currency.coin.code")
    network_name: CharField = CharField(source="currency.network.name")
    amount: DecimalField = DecimalField(
        source="standard_amount",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
    )
    address: CharField = CharField(source="wallet.address")

    class Meta:
        model = Payment
        fields = [
            "id",
            "address",
            "reference",
            "order_id",
            "order_description",
            "status",
            "coin_code",
            "network_name",
            "amount",
            "fee",
            "due_date",
        ]


class PublicDonationLinkSerializer(BaseSerializer):
    class Meta:
        model = DonationLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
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


class PublicPosLinkSerializer(BaseSerializer):
    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "slug",
        ]


class PublicSubscriptionCustomerSerializer(BaseSerializer):
    class Meta:
        model = SubscriptionCustomer
        fields = [
            *BaseSerializer.Meta.fields,
            "subscription",
            "email",
        ]


# endregion


# region self serializers

class SelfShopTokenSerializer(ModelSerializer):
    token: CharField = CharField(source="key", read_only=True)
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = ShopToken
        fields = [
            "token",
            "user",
            "shop",
        ]


class SelfUserSerializer(ModelSerializer):
    phone: PhoneNumberField = PhoneNumberField(required=False)
    company: RegexField = RegexField("^[a-zA-Z ]{0,32}$", required=False)
    tokens: SelfShopTokenSerializer = SelfShopTokenSerializer(many=True)

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "is_active",
            "company",
            "tokens",
        ]
        read_only_fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "is_active",
            "tokens",
        ]


class SelfShopSerializer(ModelSerializer):
    owner = HiddenField(default=CurrentUserDefault())
    name: CharField = CharField(read_only=True)
    active: BooleanField = BooleanField(read_only=True)
    webhook_url: URLField = URLField(read_only=True)

    auto_convert_currency_name = CharField(
        source="auto_convert_currency.name",
        read_only=True,
    )

    class Meta:
        model = Shop
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "owner",
            "active",
            "default",
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert_currency_name",
            "auto_convert",
        ]


class SelfShopCreateSerializer(ModelSerializer):
    name: RegexField = RegexField("^[a-zA-Z1-9 ]{2,32}$", required=True)
    password: CharField = CharField(required=True, write_only=True)
    active: BooleanField = BooleanField(read_only=True)
    webhook_url: URLField = URLField(read_only=True)
    underpaid_threshold: DecimalField = DecimalField(
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        max_digits=PERCENTAGE_MAX_DIGITS,
        min_value=0,
        max_value=0.1,
        read_only=True,
    )
    overpaid_threshold: DecimalField = DecimalField(
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        max_digits=PERCENTAGE_MAX_DIGITS,
        min_value=0,
        max_value=0.1,
        read_only=True,
    )
    auto_convert_currency = CharField(
        source="auto_convert_currency.name",
        read_only=True,
    )
    auto_convert: BooleanField = BooleanField(read_only=True)

    class Meta:
        model = Shop
        fields = [
            "name",
            "password",
            "default",
            "active",
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert",
        ]


class SelfShopUpdateWithPasswordSerializer(ModelSerializer):
    name: RegexField = RegexField("^[a-zA-Z1-9 ]{2,32}$", required=False)
    active: BooleanField = BooleanField(required=False)
    webhook_url: URLField = URLField(max_length=500, required=False)

    password: CharField = CharField(required=True, write_only=True)

    underpaid_threshold: DecimalField = DecimalField(
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        max_digits=PERCENTAGE_MAX_DIGITS,
        min_value=0,
        max_value=0.1,
        read_only=True,
    )
    overpaid_threshold: DecimalField = DecimalField(
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        max_digits=PERCENTAGE_MAX_DIGITS,
        min_value=0,
        max_value=0.1,
        read_only=True,
    )
    auto_convert_currency: CharField = CharField(
        source="auto_convert_currency.name",
        read_only=True,
    )
    auto_convert: BooleanField = BooleanField(read_only=True)

    class Meta:
        model = Shop
        fields = [
            "name",
            "password",
            "active",
            "default",
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert",
        ]


class SelfShopBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=20,
        decimal_places=5,
        rounding=decimal.ROUND_DOWN,
    )
    currency_name: CharField = CharField()


class SelfShopEstimatedBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=20,
        decimal_places=5,
        rounding=decimal.ROUND_DOWN,
    )


class SelfShopTotalInvoicesDigestSerializer(Serializer):
    all_time = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )
    last_month = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )
    last_week = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )
    today = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )


class SelfShopGenerateInvoiceSerializer(ModelSerializer):
    amount: FloatField = FloatField(
        min_value=1,
        max_value=1000,
    )
    order_description: CharField = CharField(
        max_length=100,
        required=False,
        default=None,
    )
    order_id: CharField = CharField(
        max_length=100,
        required=False,
        default=None,
    )
    currency: CharField = CharField(default="USDTERC20", write_only=True)
    fixed_rate: BooleanField = BooleanField(default=True, write_only=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None, write_only=True)
    commission_paid_by_user: BooleanField = BooleanField(default=None, write_only=True)
    id: UUIDField = UUIDField(read_only=True)
    reference: CharField = CharField(read_only=True)
    standard_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    currency_name: CharField = CharField(source="currency.name", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id",
            "amount",
            "order_description",
            "order_id",
            "currency",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "reference",
            "standard_amount",
            "currency_name",
        ]


class SelfShopCurrencySerializer(BaseSerializer):
    id = CharField()
    currency_id = CharField(source="currency.id", read_only=True)
    currency_name = CharField(source="currency.name", read_only=True)
    currency_popular = CharField(source="currency.popular", read_only=True)
    currency_stable = CharField(source="currency.stable", read_only=True)
    currency_fee = DecimalField(
        source="currency.original_fee",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=4,
        read_only=True,
    )
    currency_price = DecimalField(
        source="currency.coin.standard_price",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=4,
        read_only=True,
    )

    class Meta:
        model = ShopCurrency
        fields = [
            "id",
            "currency_id",
            "currency_name",
            "currency_popular",
            "currency_stable",
            "active",
            "auto_convert",
            "commission_paid_by_user",
            "fee_paid_by_user",
            "currency_fee",
            "currency_price",
        ]


class SelfInvoiceSerializer(BaseSerializer):
    currency: CharField = CharField(default="USDTERC20", write_only=True)
    reference: CharField = CharField(read_only=True)
    standard_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    currency_name: CharField = CharField(source="currency.name", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            *BaseSerializer.Meta.fields,
            "amount",
            "currency",
            "order_description",
            "order_id",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "reference",
            "standard_amount",
            "currency_name",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        validated_data["currency"] = get_object_or_404(Currency, name=validated_data["currency"])
        validated_data["method"] = int(Invoice.Method.ONLINE.value)
        return super().create(validated_data)


# class SelfInvoiceSerializer(SupportInvoiceSerializer):
#     pass


class SelfPaymentSerializer(BaseSerializer):
    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    status: CharField = CharField(source="standard_status")
    address: CharField = CharField(read_only=True)
    currency: CharField = CharField(source="currency.name")
    amount: DecimalField = DecimalField(
        source="standard_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    fixed_rate: BooleanField = BooleanField(read_only=True)
    fee_paid_by_user: BooleanField = BooleanField(read_only=True)
    commission_paid_by_user: BooleanField = BooleanField(read_only=True)
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    invoice_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    deposit_hash: CharField = CharField(read_only=True)
    deposit_block_date: DateTimeField = DateTimeField()

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "order_id",
            "order_description",
            "status",
            "address",
            "currency",
            "amount",
            "received_amount",
            "outcome_amount",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "rate",
            "invoice_reference",
            "invoice_currency",
            "invoice_amount",
            "deposit_hash",
            "deposit_block_date",
        ]


class SelfShopGenerateAffiliateWithdrawalSerializer(ModelSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=16,
    )
    address: CharField = CharField(
        max_length=100,
        required=True,
    )
    note: CharField = CharField(
        max_length=64,
        required=False,
        allow_null=True,
        allow_blank=True,
    )

    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    currency: CharField = CharField(read_only=True)
    shop: UUIDField = UUIDField(source="preliminary_transaction.shop", read_only=True)
    reference: CharField = CharField(read_only=True)
    standard_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    currency_name: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
    )

    class Meta:
        model = Withdrawal
        fields = [
            "id",
            "created_at",
            "shop",
            "reference",
            "currency",
            "currency_name",
            "amount",
            "standard_amount",
            "address",
            "status",
            "note",
            "fee",
            "commission",
        ]


class SelfShopGenerateWithdrawalSerializer(ModelSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=16,
    )
    currency: CharField = CharField(required=True)
    address: CharField = CharField(
        max_length=100,
        required=True,
    )
    note: CharField = CharField(
        max_length=64,
        required=False,
        allow_null=True,
        allow_blank=True,
    )

    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    shop: UUIDField = UUIDField(source="preliminary_transaction.shop", read_only=True)
    reference: CharField = CharField(read_only=True)
    standard_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    currency_name: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
    )

    class Meta:
        model = Withdrawal
        fields = [
            "id",
            "created_at",
            "shop",
            "reference",
            "currency",
            "currency_name",
            "amount",
            "standard_amount",
            "address",
            "status",
            "note",
            "fee",
            "commission",
        ]


class SelfWithdrawalSerializer(ModelSerializer):
    shop: UUIDField = UUIDField(source="preliminary_transaction.shop")
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    currency_name: CharField = CharField(
        source="currency.name",
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_fee",
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_commission",
    )

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "currency",
            "currency_name",
            "amount",
            "address",
            "status",
            "note",
            "fee",
            "commission",
        ]


class SelfConversionSerializer(ModelSerializer):
    amount_from: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
    )
    currency_name_from: CharField = CharField(
        source="currency.name",
    )
    amount_to: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_converted_amount",
    )
    currency_name_to: CharField = CharField(
        source="destination_currency.name",
    )
    status: CharField = CharField(
        source="get_status_display",
    )

    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "amount_from",
            "currency_name_from",
            "amount_to",
            "currency_name_to",
            "status",
        ]


class GenerateConversionSerializer(ModelSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        required=True,
        write_only=True,
    )
    currency: CharField = CharField(required=True)
    destination_currency: CharField = CharField(required=True)
    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    shop: UUIDField = UUIDField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    reference: CharField = CharField(read_only=True)
    amount_from: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
        read_only=True,
    )
    currency_name_from: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    amount_to: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_converted_amount",
        read_only=True,
    )
    currency_name_to: CharField = CharField(
        source="destination_currency.name",
        read_only=True,
    )
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
    )
    type: CharField = CharField(
        source="get_type_display",
        read_only=True,
    )

    class Meta:
        model = Conversion
        fields = [
            "amount",
            "currency",
            "destination_currency",
            "id",
            "created_at",
            "shop",
            "reference",
            "amount_from",
            "currency_name_from",
            "amount_to",
            "currency_name_to",
            "status",
            "fee",
            "commission",
            "type",
        ]


class SelfGeneratePaymentSerializer(ModelSerializer):
    amount: FloatField = FloatField(
        min_value=1,
        max_value=1000,
        required=True,
    )
    currency: CharField = CharField(default="USDTERC20")
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None, write_only=True)
    commission_paid_by_user: BooleanField = BooleanField(default=None, write_only=True)
    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    address: CharField = CharField(source="wallet.address", read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(
        source="currency.coin.code",
        read_only=True,
    )
    network_name: CharField = CharField(
        source="currency.network.name",
        read_only=True,
    )
    standard_amount: DecimalField = DecimalField(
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
    due_date: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = Payment
        fields = [
            "amount",
            "currency",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "id",
            "created_at",
            "address",
            "status",
            "coin_code",
            "network_name",
            "standard_amount",
            "fee",
            "due_date",
        ]


class SelfAffiliateStatsSerializer(Serializer):
    balance: FloatField = FloatField()
    total: FloatField = FloatField()
    expected: FloatField = FloatField()
    referral_count: IntegerField = IntegerField()
    referral_link: CharField = CharField()


class SelfAffiliateReferralSerializer(Serializer):
    level: IntegerField = IntegerField()
    email: CharField = CharField()
    transaction_count: IntegerField = IntegerField()
    total_amount: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )


class SessionSerializer(ModelSerializer):
    class Meta:
        model = Session
        fields = [
            "id",
            "created_at",
            "ip_address",
            "user",
        ]


class SelfReferralLinkSerializer(ModelSerializer):
    slug: SlugField = SlugField(
        required=True,
        validators=[
            UniqueValidator(
                queryset=ReferralLink.objects.all(),
                message="This value have been chosen by someone else, please pick another.",
            ),
        ],
    )
    created_at: DateTimeField = DateTimeField(read_only=True)
    earnings: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    standard_page: CharField = CharField(read_only=True)
    registrations_count: IntegerField = IntegerField(read_only=True)
    visited_count: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = ReferralLink
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "page",
            "slug",
            "earnings",
            "standard_page",
            "registrations_count",
            "visited_count",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        return ReferralLink.objects.create(**validated_data)


class SelfGenerateReferralLinkSerializer(ModelSerializer):
    slug: SlugField = SlugField(
        required=True,
        validators=[
            UniqueValidator(
                queryset=ReferralLink.objects.all(),
                message="This value have been chosen by someone else, please pick another.",
            ),
        ],
    )
    name: CharField = CharField(required=True)
    page: IntegerField = IntegerField(required=True)

    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    earnings: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    standard_page: CharField = CharField(read_only=True)
    registrations_count: IntegerField = IntegerField(read_only=True)
    visited_count: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = ReferralLink
        fields = [
            "id",
            "created_at",
            "name",
            "page",
            "standard_page",
            "slug",
            "visited_count",
            "registrations_count",
            "earnings",
        ]

    def create(self, validated_data):
        validated_data["shop"] = self.context["shop"]
        return ReferralLink.objects.create(**validated_data)


class SelfMemberSerializer(BaseSerializer):
    class Meta:
        model = Member
        fields = [
            *BaseSerializer.Meta.fields,
            "user",
            "shop",
            "invoices",
            "payments",
            "api_keys",
            "balances",
            "shop_settings",
        ]


class SelfMemberUpsertSerializer(BaseSerializer):
    password: CharField = CharField(required=True, write_only=True)
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Member
        fields = [
            *BaseSerializer.Meta.fields,
            "password",
            "user",
            "shop",
            "invoices",
            "payments",
            "api_keys",
            "balances",
            "shop_settings",
        ]

    def validate(self, data):
        data["shop"] = self.context["shop"]
        del data["password"]
        return data


class SelfDonationLinkSerializer(BaseSerializer):
    class Meta:
        model = DonationLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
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


class SelfPosLinkSerializer(BaseSerializer):
    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "slug",
        ]


class SelfSubscriptionSerializer(BaseSerializer):
    currency: CharField = CharField(source="currency.name")
    amount: FloatField = FloatField(source="standard_amount")

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "interval_day",
            "currency",
            "amount",
            "title",
        ]


class SelfInviteSubscriptionCustomerSerializer(Serializer):
    email: EmailField = EmailField(max_length=256)
    subscription: UUIDField = UUIDField(read_only=True)
    id: UUIDField = UUIDField(read_only=True)


class SelfGenerateMassWithdrawalItemSerializer(Serializer):
    currency: CharField = CharField(max_length=16, required=True, source="currency.name")
    amount: FloatField = FloatField(required=True, source="standard_amount")
    address: CharField = CharField(max_length=128, source="withdrawal.address")


class SelfGenerateMassWithdrawalSerializer(Serializer):
    items: SelfGenerateMassWithdrawalItemSerializer = SelfGenerateMassWithdrawalItemSerializer(
        many=True,
        source="transaction_requests",
    )


class SelfGenerateDonationLinkSerializer(ModelSerializer):
    slug: CharField = CharField(max_length=64, required=True)
    require_email: BooleanField = BooleanField(required=True)
    show_email: BooleanField = BooleanField(required=True)
    require_phone: BooleanField = BooleanField(required=True)
    show_phone: BooleanField = BooleanField(required=True)
    require_name: BooleanField = BooleanField(required=True)
    show_name: BooleanField = BooleanField(required=True)
    require_social_link: BooleanField = BooleanField(required=True)
    show_social_link: BooleanField = BooleanField(required=True)

    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    shop: UUIDField = UUIDField(read_only=True)

    class Meta:
        model = DonationLink
        fields = [
            "id",
            "created_at",
            "shop",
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


class SelfGeneratePosLinkSerializer(ModelSerializer):
    slug: CharField = CharField(max_length=64, required=True)

    id: UUIDField = UUIDField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)
    shop: UUIDField = UUIDField(read_only=True)

    class Meta:
        model = PosLink
        fields = [
            "id",
            "created_at",
            "shop",
            "slug",
        ]


class SelfGenerateSubscriptionSerializer(Serializer):
    interval_day: IntegerField = IntegerField(required=True)
    currency: CharField = CharField(max_length=16, required=True)
    amount: FloatField = FloatField(required=True, source="standard_amount")
    title: CharField = CharField(required=True)
    id: UUIDField = UUIDField(read_only=True)


class SelfDailyDepositCurrencySerializer(Serializer):
    currency_name = CharField()
    amount = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )
    percentage = DecimalField(
        max_digits=5,
        decimal_places=2,
    )


class SelfPeriodicallyDepositSerializer(Serializer):
    created_at = DateTimeField()
    amount = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )


class SelfDailyAffiliateDepositSerializer(Serializer):
    reference: CharField = CharField()
    created_at: DateTimeField = DateTimeField()
    estimated_amount: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    email: CharField = CharField()
    level: IntegerField = IntegerField()


class SelfShopWalletSerializer(WithOTPSerializer):
    status: CharField = CharField(source="standard_status", read_only=True)

    class Meta:
        model = ShopWallet
        fields = [
            *WithOTPSerializer.Meta.fields,
            "shop",
            "address",
            "status",
        ]
        read_only_fields = [
            "shop",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        return super().create(validated_data)


class SelfShopIPSerializer(WithOTPSerializer):
    status: CharField = CharField(source="standard_status", read_only=True)

    class Meta:
        model = ShopIP
        fields = [
            *WithOTPSerializer.Meta.fields,
            "shop",
            "address",
            "status",
        ]
        read_only_fields = [
            "shop",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        return super().create(validated_data)

# endregion
