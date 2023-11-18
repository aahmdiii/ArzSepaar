import decimal

from django.contrib.auth.models import Group
from django.db import (
    IntegrityError,
    transaction as db_transaction,
)
from django.shortcuts import get_object_or_404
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

from backend.srvs.gateway.api.exceptions import (
    CurrencyDoesNotExist,
    UserDoesNotExist,
)
from backend.srvs.gateway.api.models import (
    Block,
    Coin,
    Conversion,
    Currency,
    DonationLink,
    Hook,
    Invoice,
    MassWithdrawal,
    Member,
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
    Wallet,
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
        source="standard_status",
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
    user: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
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

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        shop: Shop = get_object_or_404(Shop, id=shop_pk)

        validated_data["user_id"] = shop.owner_id
        return super().create(validated_data)


class SupportReferralLinkSerializer(SupportShopSubResourceSerializer):
    earnings: DecimalField = DecimalField(max_digits=20, decimal_places=2, read_only=True)
    page: CharField = CharField(source="standard_page", read_only=True)
    slug: CharField = CharField(read_only=True)
    registrations_count: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = ReferralLink
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "shop",
            "page",
            "slug",
            "visited_count",
            "registrations_count",
            "earnings",
        ]


class SupportShopIPSerializer(BaseSerializer):
    status: CharField = CharField(source="standard_status", read_only=True)

    class Meta:
        model = ShopIP
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "address",
            "status",
        ]


class SupportShopWalletSerializer(BaseSerializer):
    currency: CharField = CharField(source="currency.name", required=True)
    status: CharField = CharField(source="standard_status", read_only=True)

    class Meta:
        model = ShopWallet
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "currency",
            "address",
            "status",
        ]

    def create(self, validated_data):
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"]["name"])

        validated_data["currency"] = currency
        return super().create(validated_data)


class SupportMemberSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    invoices: CharField = CharField(source="standard_invoices", read_only=True)
    payments: CharField = CharField(source="standard_payments", read_only=True)
    api_keys: CharField = CharField(source="standard_api_keys", read_only=True)
    balances: CharField = CharField(source="standard_balances", read_only=True)
    shop_settings: CharField = CharField(source="standard_shop_settings", read_only=True)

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
        ]


class SupportDonationLinkSerializer(BaseSerializer):
    visited_count: IntegerField = IntegerField(read_only=True)
    transactions_count: IntegerField = IntegerField(read_only=True)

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
            "visited_count",
            "transactions_count",
        ]


class SupportPosLinkSerializer(BaseSerializer):
    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "slug",
        ]


class SupportSubscriptionCustomerSerializer(BaseSerializer):
    class Meta:
        model = SubscriptionCustomer
        fields = [
            *BaseSerializer.Meta.fields,
            "email",
            "accepted",
        ]


class SupportSubscriptionSerializer(BaseSerializer):
    subscribers: SupportSubscriptionCustomerSerializer = SupportSubscriptionCustomerSerializer(
        many=True,
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "interval_day",
            "currency",
            "amount",
            "title",
            "order_id",
            "order_description",
            "subscribers",
        ]


class SupportManualCollectPayment(Serializer):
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
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
    )
    type: CharField = CharField(
        source="standard_type",
        read_only=True,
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
            "commission",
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
        read_only=True,
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    currency: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_fee",
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
    )
    type: CharField = CharField(
        source="standard_type",
        read_only=True,
    )

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "preliminary_transaction",
            "shop",
            "currency",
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
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
        read_only=True,
    )
    currency: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    converted_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_converted_amount",
        read_only=True,
    )
    destination_currency: CharField = CharField(
        source="destination_currency.name",
        read_only=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    type: CharField = CharField(
        source="standard_type",
        read_only=True,
    )

    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "preliminary_transaction",
            "amount",
            "currency",
            "converted_amount",
            "destination_currency",
            "commission",
            "type",
            "status",
        ]


class SupportTransactionSerializer(BaseSerializer):
    payment: UUIDField = UUIDField(
        source="transaction_request.payment.pk",
        read_only=True,
    )
    currency: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    type: CharField = CharField(
        source="standard_type",
        read_only=True,
    )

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


class SupportHookSerializer(BaseSerializer):
    class Meta:
        model = Hook
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "webhook_url",
            "status",
            "payload",
        ]


class SupportWalletSerializer(BaseSerializer):
    network = CharField(source="network.name")

    class Meta:
        model = Wallet
        fields = [
            *BaseSerializer.Meta.fields,
            "address",
            "memo",
            "network",
            "read_at",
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


# region self serializers


class MerchantShopTokenSerializer(ModelSerializer):
    token: CharField = CharField(source="key", read_only=True)
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    user: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = ShopToken
        fields = [
            "token",
            "user",
            "shop",
        ]

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        shop: Shop = get_object_or_404(Shop, id=shop_pk)

        validated_data["shop"] = shop
        validated_data["user_id"] = shop.owner_id
        return super().create(validated_data)


class MerchantShopSerializer(BaseSerializer):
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
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert_currency_name",
            "auto_convert",
        ]


class MerchantUserSerializer(ModelSerializer):
    tokens: MerchantShopTokenSerializer = MerchantShopTokenSerializer(many=True)
    default_shop: MerchantShopSerializer = MerchantShopSerializer()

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
            "default_shop",
        ]
        read_only_fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "is_active",
            "tokens",
            "company",
            "phone",
            "default_shop",
        ]


class MerchantShopCreateSerializer(BaseSerializer):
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
            "active",
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert",
        ]


class MerchantShopUpdateWithPasswordSerializer(BaseSerializer):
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
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "auto_convert_currency",
            "auto_convert",
        ]


class MerchantShopBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=20,
        decimal_places=5,
        rounding=decimal.ROUND_DOWN,
    )
    currency_name: CharField = CharField()


class MerchantShopEstimatedBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=20,
        decimal_places=5,
        rounding=decimal.ROUND_DOWN,
    )


class MerchantShopTotalInvoicesDigestSerializer(Serializer):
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


class MerchantShopCurrencySerializer(BaseSerializer):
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


class MerchantInvoiceSerializer(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    reference: CharField = CharField(read_only=True)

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
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        validated_data["method"] = int(Invoice.Method.ONLINE.value)
        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals
        return super().create(validated_data)


class MerchantPaymentSerializer(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None)
    commission_paid_by_user: BooleanField = BooleanField(default=None)
    order_id: CharField = CharField(default=None)
    order_description: CharField = CharField(default=None)

    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(source="standard_status", read_only=True)
    address: CharField = CharField(source="wallet.address", read_only=True)
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    deposit_hash: CharField = CharField(read_only=True)
    deposit_block_date: DateTimeField = DateTimeField(read_only=True)
    fee: DecimalField = DecimalField(
        source="standard_fee",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    commission: DecimalField = DecimalField(
        source="standard_commission",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
    )
    preliminary_model: CharField = CharField(read_only=True)
    preliminary_reference: CharField = CharField(source="preliminary_transaction.reference", read_only=True)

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
            "deposit_hash",
            "deposit_block_date",
            "fee",
            "commission",
            "preliminary_model",
            "preliminary_reference",
        ]

    def create(self, validated_data):
        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        validated_data["preliminary_transaction"] = PreliminaryTransaction.objects.create(
            shop=Shop.objects.get(id=self.context["view"].kwargs["shop_pk"]),
        )

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals

        validated_data["type"] = int(Payment.Type.PAYMENT.value)
        return super().create(validated_data)


class MerchantBaseWithdrawalSerializer(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name")
    address: CharField = CharField(
        max_length=100,
        required=True,
    )
    note: CharField = CharField(
        max_length=64,
        required=False,
    )
    shop: UUIDField = UUIDField(source="preliminary_transaction.shop", read_only=True)
    reference: CharField = CharField(read_only=True)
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

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "currency",
            "amount",
            "address",
            "status",
            "note",
            "fee",
            "commission",
        ]


class MerchantWithdrawalSerializer(MerchantBaseWithdrawalSerializer, WithOTPSerializer):
    class Meta(MerchantBaseWithdrawalSerializer.Meta):
        fields = [
            *MerchantBaseWithdrawalSerializer.Meta.fields,
            *WithOTPSerializer.Meta.fields,
        ]

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        preliminary_transaction = PreliminaryTransaction.objects.create(shop_id=shop_pk)
        validated_data["preliminary_transaction"] = preliminary_transaction

        validated_data["type"] = Withdrawal.Type.WITHDRAW

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals
        return super().create(validated_data)


class MerchantAffiliateWithdrawalSerializer(MerchantBaseWithdrawalSerializer, WithOTPSerializer):
    currency: CharField = CharField(source="currency.name", read_only=True)

    class Meta(MerchantBaseWithdrawalSerializer.Meta):
        fields = [
            *MerchantBaseWithdrawalSerializer.Meta.fields,
            *WithOTPSerializer.Meta.fields,
        ]

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")

        currency: Currency = Currency.objects.get(name="USDTTRC20")
        preliminary_transaction = PreliminaryTransaction.objects.create(shop_id=shop_pk)

        validated_data["currency"] = currency
        validated_data["preliminary_transaction"] = preliminary_transaction
        validated_data["type"] = Withdrawal.Type.AFFILIATE_WITHDRAW
        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals
        return super().create(validated_data)


class MerchantMassWithdrawalSerializer(WithOTPSerializer, BaseSerializer):
    withdrawals: MerchantBaseWithdrawalSerializer = MerchantBaseWithdrawalSerializer(many=True)
    shop: UUIDField = UUIDField(read_only=True)
    reference: CharField = CharField(read_only=True)

    class Meta:
        model = MassWithdrawal
        fields = [
            *WithOTPSerializer.Meta.fields,
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "withdrawals",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        with db_transaction.atomic():
            withdrawals = validated_data.pop("withdrawals")
            mass_withdrawal: MassWithdrawal = super().create(validated_data)

            for withdrawal in withdrawals:
                try:
                    currency: Currency = Currency.objects.get(name=withdrawal["currency"]["name"])
                except Currency.DoesNotExist:
                    raise CurrencyDoesNotExist

                amount = withdrawal["standard_amount"] * 10 ** currency.coin.decimals
                withdrawal: Withdrawal = Withdrawal(
                    currency=currency,
                    amount=amount,
                    address=withdrawal["address"],
                    preliminary_transaction=mass_withdrawal,
                    fee=0,
                    commission=0,
                    type=Withdrawal.Type.MASS_WITHDRAWAL,
                )
                withdrawal.save()

        return mass_withdrawal


class MerchantConversionSerializer(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    destination_currency: CharField = CharField(source="destination_currency.name", required=True)

    shop: UUIDField = UUIDField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    reference: CharField = CharField(read_only=True)

    converted_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_converted_amount",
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
            *BaseSerializer.Meta.fields,
            "amount",
            "currency",
            "destination_currency",
            "converted_amount",
            "shop",
            "reference",
            "status",
            "fee",
            "commission",
            "type",
        ]

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist
        validated_data["currency"] = currency

        destination_currency_name = validated_data.pop("destination_currency").pop("name")
        try:
            destination_currency: Currency = Currency.objects.get(name=destination_currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist
        validated_data["destination_currency"] = destination_currency

        preliminary_transaction = PreliminaryTransaction.objects.create(shop_id=shop_pk)
        validated_data["preliminary_transaction"] = preliminary_transaction

        validated_data["type"] = Conversion.Type.MANUAL_CONVERT
        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals
        return super().create(validated_data)


class MerchantAffiliateStatsSerializer(Serializer):
    balance: FloatField = FloatField()
    total: FloatField = FloatField()
    expected: FloatField = FloatField()
    referral_count: IntegerField = IntegerField()
    referral_link: CharField = CharField()


class MerchantAffiliateReferralSerializer(Serializer):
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


class MerchantReferralLinkSerializer(ModelSerializer):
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


class MerchantMemberSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    user: EmailField = EmailField()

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

    @staticmethod
    def validate_user(value: str) -> User:
        try:
            user: User = User.objects.get(email=value)
        except User.DoesNotExist:
            raise UserDoesNotExist

        return user

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        validated_data["shop_id"] = shop_pk
        return super().create(validated_data)


class MerchantDonationLinkSerializer(BaseSerializer):
    shop: UUIDField = UUIDField(read_only=True)
    visited_count: IntegerField = IntegerField(read_only=True)
    transactions_count: IntegerField = IntegerField(read_only=True)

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
            "visited_count",
            "transactions_count",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        return super().create(validated_data)


class MerchantPosLinkSerializer(BaseSerializer):
    shop: UUIDField = UUIDField(read_only=True)

    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "slug",
        ]

    def create(self, validated_data):
        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])
        return super().create(validated_data)


class MerchantSubscriptionCustomerSerializer(BaseSerializer):
    class Meta:
        model = SubscriptionCustomer
        fields = [
            "email",
            "accepted",
        ]
        read_only_fields = [
            "accepted",
        ]


class MerchantSubscriptionSerializer(BaseSerializer):
    customers: MerchantSubscriptionCustomerSerializer = MerchantSubscriptionCustomerSerializer(
        source="existing_customers",
        many=True,
        required=False,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    shop: UUIDField = UUIDField(read_only=True)
    customers_count: IntegerField = IntegerField(source="existing_customers_count", read_only=True)
    reference: CharField = CharField(read_only=True)

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "interval_day",
            "currency",
            "amount",
            "title",
            "order_id",
            "order_description",
            "customers",
            "customers_count",
        ]

    def create(self, validated_data):
        customers = validated_data.pop("existing_customers", None)

        validated_data["shop"] = Shop.objects.get(id=self.context["view"].kwargs["shop_pk"])

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist
        validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10 ** currency.coin.decimals

        with db_transaction.atomic():
            subscription = super().create(validated_data)

            if customers:
                for customer in customers:
                    SubscriptionCustomer.objects.create(
                        email=customer["email"],
                        subscription=subscription,
                    )

        return subscription

    def update(self, instance, validated_data):
        customers = validated_data.pop("existing_customers", None)
        subscription = super().update(instance, validated_data)
        if customers is None:
            return subscription

        SubscriptionCustomer.objects.filter(subscription=subscription).update(is_deleted=True)
        for customer in customers:
            try:
                SubscriptionCustomer.objects.create(
                    email=customer["email"],
                    subscription=subscription,
                )
            except IntegrityError:
                SubscriptionCustomer.objects.filter(
                    email=customer["email"],
                    subscription=subscription,
                ).update(is_deleted=False)
        return subscription


class MerchantInviteSubscriptionCustomerSerializer(Serializer):
    email: EmailField = EmailField(max_length=256)
    subscription: UUIDField = UUIDField(read_only=True)
    id: UUIDField = UUIDField(read_only=True)


class MerchantDailyDepositCurrencySerializer(Serializer):
    currency_name = CharField()
    amount = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )
    percentage = DecimalField(
        max_digits=5,
        decimal_places=2,
    )


class MerchantPeriodicallyDepositSerializer(Serializer):
    created_at = DateTimeField()
    amount = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
    )


class MerchantAffiliateDepositSerializer(Serializer):
    reference: CharField = CharField()
    created_at: DateTimeField = DateTimeField()
    estimated_amount: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    email: CharField = CharField()
    level: IntegerField = IntegerField()


class MerchantShopWalletSerializer(WithOTPSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    currency: CharField = CharField(source="currency.name", required=True)
    status: CharField = CharField(source="standard_status", read_only=True)

    class Meta:
        model = ShopWallet
        fields = [
            *WithOTPSerializer.Meta.fields,
            "shop",
            "currency",
            "address",
            "status",
        ]
        read_only_fields = [
            "shop",
        ]

    def create(self, validated_data):
        shop_pk = self.context["view"].kwargs["shop_pk"]
        currency: Currency = get_object_or_404(Currency, name=validated_data["currency"]["name"])

        validated_data["shop"] = get_object_or_404(Shop, pk=shop_pk)
        validated_data["currency"] = currency
        return super().create(validated_data)


class MerchantShopIPSerializer(WithOTPSerializer):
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
