import decimal

from django.contrib.auth.models import (
    Group,
)
from django.shortcuts import (
    get_object_or_404,
)
from rest_framework.fields import (
    BooleanField,
    CharField,
    DateTimeField,
    DecimalField,
    FloatField,
    IntegerField,
    JSONField,
    ReadOnlyField,
    SerializerMethodField,
    UUIDField,
)
from rest_framework.relations import (
    PrimaryKeyRelatedField,
)
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Conversion,
    Currency,
    DonationLink,
    FiatPayment,
    Hook,
    Invoice,
    Member,
    Network,
    Payment,
    PosLink,
    ReferralLink,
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
from backend.srvs.gateway.core.serializers import (
    BaseInvoiceSerializer,
    BaseSerializer,
)
from backend.srvs.gateway.core.settings import (
    CRYPTO_MAX_DIGITS,
    PRICE_MAX_DIGITS,
    ROUND_DECIMAL,
)
from backend.srvs.gateway.merchant.serializers import (
    FiatPaymentSerializer as BaseFiatPaymentSerializer,
)
from backend.srvs.gateway.support.settings import (
    TELEGRAM_BOT_URL,
)


class GroupSerializer(Serializer):
    name: CharField = CharField()


class UserGroupSerializer(ModelSerializer):
    class Meta:
        model = Group
        fields = [
            "name",
        ]


class ProfileSerializer(ModelSerializer):
    telegram_link: SerializerMethodField = SerializerMethodField()
    permissions: JSONField = JSONField(source="support_permissions", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "telegram_link",
            "permissions",
        ]
        read_only_fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "telegram_link",
            "permissions",
        ]

    @staticmethod
    def get_telegram_link(obj: User):
        return f"{TELEGRAM_BOT_URL}?start={obj.id}"


class UserSerializer(ModelSerializer):
    status: CharField = CharField(read_only=True)
    invitee: CharField = CharField(
        source="referral_link.shop.owner",
        read_only=True,
        default=None,
    )
    id: UUIDField = UUIDField(read_only=True)
    last_login_ip: CharField = CharField(read_only=True, default=None)
    date_joined: DateTimeField = DateTimeField(read_only=True)
    last_login: DateTimeField = DateTimeField(read_only=True)
    groups: UserGroupSerializer = UserGroupSerializer(
        allow_null=True,
        many=True,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "country",
            "language",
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


class ShopSerializer(BaseSerializer):
    auto_convert_currency = CharField(
        source="auto_convert_currency.name",
        read_only=True,
    )
    owner_email: CharField = CharField(source="owner.email", read_only=True)
    balance = DecimalField(
        source="estimated_balance.balance",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        read_only=True,
        normalize_output=True,
    )
    mock: BooleanField = BooleanField(read_only=True)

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
            "balance",
            "mock",
            "commission_rate",
        ]


class ShopSubResourceSerializer(ModelSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        validated_data["shop_id"] = shop_pk
        return super().create(validated_data)


class ShopTokenSerializer(ShopSubResourceSerializer):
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

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        shop: Shop = get_object_or_404(Shop, id=shop_pk)

        validated_data["user_id"] = shop.owner_id
        return super().create(validated_data)


class ReferralLinkSerializer(ShopSubResourceSerializer):
    earnings: DecimalField = DecimalField(
        max_digits=20,
        decimal_places=2,
        read_only=True,
        normalize_output=True,
    )
    page: CharField = CharField(read_only=True)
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


class ShopIPSerializer(BaseSerializer):
    status: CharField = CharField(read_only=True)
    shop_name: CharField = CharField(
        source="shop.name",
        read_only=True,
    )
    owner_email: CharField = CharField(
        source="shop.owner.email",
        read_only=True,
    )

    class Meta:
        model = ShopIP
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "address",
            "status",
            "shop_name",
            "owner_email",
        ]


class ShopWalletSerializer(BaseSerializer):
    currency: CharField = CharField(source="currency.name", required=True)
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
    is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    shop_name: CharField = CharField(
        source="shop.name",
        read_only=True,
    )
    owner_email: CharField = CharField(
        source="shop.owner.email",
        read_only=True,
    )

    class Meta:
        model = ShopWallet
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "address",
            "shop_name",
            "owner_email",
        ]

    def create(self: Self, validated_data):
        currency: Currency = get_object_or_404(
            Currency,
            name=validated_data["currency"]["name"],
        )

        validated_data["currency"] = currency
        return super().create(validated_data)


class MemberSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    wallet: CharField = CharField(read_only=True)
    payments_tools: CharField = CharField(read_only=True)
    transactions: CharField = CharField(read_only=True)
    analytics: CharField = CharField(read_only=True)
    affiliate_programs: CharField = CharField(read_only=True)
    shop_settings: CharField = CharField(read_only=True)

    class Meta:
        model = Member
        fields = [
            *BaseSerializer.Meta.fields,
            "user",
            "shop",
            "wallet",
            "payments_tools",
            "transactions",
            "analytics",
            "affiliate_programs",
            "shop_settings",
        ]


class AffiliateUserSerializer(UserSerializer):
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


class AffiliateStatsSerializer(Serializer):
    balance: FloatField = FloatField()
    total: FloatField = FloatField()
    expected: FloatField = FloatField()
    referral_count: IntegerField = IntegerField()
    referral_link: CharField = CharField()


class ShopCurrencySerializer(BaseSerializer):
    currency_id = ReadOnlyField(source="currency.id")
    coin_name = ReadOnlyField(source="currency.coin.name")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_name = ReadOnlyField(source="currency.name")
    currency_popular = CharField(source="currency.popular", read_only=True)
    currency_stable = CharField(source="currency.stable", read_only=True)
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
    balance: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        rounding=decimal.ROUND_DOWN,
        default=decimal.Decimal(0),
    )

    class Meta:
        model = ShopCurrency
        fields = [
            *BaseSerializer.Meta.fields,
            "currency_id",
            "coin_name",
            "coin_code",
            "network_token_standard",
            "coin_is_native",
            "currency_name",
            "currency_popular",
            "currency_stable",
            "currency_fiat",
            "shop",
            "active",
            "auto_convert",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "balance",
        ]


class InvoiceSerializer(BaseInvoiceSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            *BaseSerializer.Meta.fields,
            "amount",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "order_description",
            "order_id",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "reference",
        ]


class DonationLinkSerializer(BaseSerializer):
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
            "active",
        ]


class PosLinkSerializer(BaseSerializer):
    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "slug",
        ]


class SubscriptionCustomerSerializer(BaseSerializer):
    class Meta:
        model = SubscriptionCustomer
        fields = [
            *BaseSerializer.Meta.fields,
            "email",
            "active",
        ]


class SubscriptionSerializer(BaseSerializer):
    subscribers: SubscriptionCustomerSerializer = SubscriptionCustomerSerializer(
        many=True,
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "interval_day",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "amount",
            "title",
            "order_id",
            "order_description",
            "subscribers",
        ]


class ManualCollectPayment(Serializer):
    tx_hash: CharField = CharField(max_length=256)
    extra_fee: DecimalField = DecimalField(
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
    )


class ApproveConversionSerializer(Serializer):
    address: CharField = CharField(max_length=256, write_only=True)
    private_key: CharField = CharField(max_length=5000, write_only=True)


class ManualWithdrawalSerializer(Serializer):
    tx_hash: CharField = CharField(max_length=256, write_only=True)

    payment: UUIDField = UUIDField(
        source="transaction_request.payment.pk",
        read_only=True,
    )
    transaction_hash: CharField = CharField(read_only=True)
    sender: CharField = CharField(read_only=True)
    receiver: CharField = CharField(read_only=True)
    amount: DecimalField = DecimalField(
        source="standard_amount",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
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
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "block_date",
            "type",
            "height",
            "fee",
        ]


class PaymentTransactionSerializer(ModelSerializer):
    id: UUIDField = UUIDField(read_only=True)
    type: CharField = CharField(read_only=True)
    created_at: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = Transaction
        fields = [
            "id",
            "type",
            "created_at",
        ]


class PaymentSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    shop_name: CharField = CharField(
        source="preliminary_transaction.shop.name",
        read_only=True,
    )
    owner_email: CharField = CharField(
        source="preliminary_transaction.shop.owner.email",
        read_only=True,
    )
    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)
    address: CharField = CharField(
        source="wallet.address",
        read_only=True,
    )
    network_explorer_url: CharField = CharField(
        source="currency.network.explorer_url",
        read_only=True,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
    currency_network: CharField = CharField(
        source="currency.network.name",
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        source="standard_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    outcome_equivalent_amount: DecimalField = DecimalField(
        source="standard_outcome_equivalent_amount",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    fixed_rate: BooleanField = BooleanField(read_only=True)
    fee_paid_by_user: BooleanField = BooleanField(read_only=True)
    commission_paid_by_user: BooleanField = BooleanField(read_only=True)
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    invoice_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    profit: DecimalField = DecimalField(
        source="standard_profit",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    real_fee: DecimalField = DecimalField(
        source="standard_real_fee",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    fee_difference: DecimalField = DecimalField(
        source="standard_fee_difference",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    deposit_hash: CharField = CharField(read_only=True)
    deposit_kyt_score: CharField = CharField(
        source="deposit_transaction.kyt_risk_score",
        read_only=True,
        allow_null=True,
    )
    deposit_block_date: DateTimeField = DateTimeField()
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
        normalize_output=True,
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
        normalize_output=True,
    )
    type: CharField = CharField(read_only=True)
    mock: BooleanField = BooleanField(read_only=True)
    confirmed_at: DateTimeField = DateTimeField(read_only=True)
    expired_at: DateTimeField = DateTimeField(read_only=True)
    rejected_at: DateTimeField = DateTimeField(read_only=True)
    overpaid_at: DateTimeField = DateTimeField(read_only=True)
    underpaid_at: DateTimeField = DateTimeField(read_only=True)
    multiple_at: DateTimeField = DateTimeField(read_only=True)
    delayed_at: DateTimeField = DateTimeField(read_only=True)
    resolved_at: DateTimeField = DateTimeField(read_only=True)
    txs: PaymentTransactionSerializer = PaymentTransactionSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "expired_at",
            "confirmed_at",
            "rejected_at",
            "overpaid_at",
            "underpaid_at",
            "multiple_at",
            "delayed_at",
            "resolved_at",
            "txs",
            "preliminary_transaction",
            "shop",
            "shop_name",
            "owner_email",
            "reference",
            "order_id",
            "order_description",
            "type",
            "status",
            "address",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "currency_network",
            "amount",
            "outcome_equivalent_amount",
            "received_amount",
            "outcome_amount",
            "profit",
            "fixed_rate",
            "fee",
            "real_fee",
            "fee_difference",
            "fee_paid_by_user",
            "commission",
            "commission_paid_by_user",
            "rate",
            "invoice_reference",
            "invoice_currency",
            "invoice_amount",
            "deposit_hash",
            "deposit_kyt_score",
            "deposit_block_date",
            "network_explorer_url",
            "mock",
        ]


class PaymentChangeCurrencySerializer(Serializer):
    currency: CharField = CharField(write_only=True)


class FiatPaymentSerializer(BaseFiatPaymentSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount_",
        read_only=True,
        normalize_output=True,
    )
    currency: ReadOnlyField = ReadOnlyField(source="currency_name")
    destination_currency: ReadOnlyField = ReadOnlyField(source="destination_currency_")

    class Meta:
        model = FiatPayment
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "order_id",
            "order_description",
            "status",
            "currency",
            "destination_currency",
            "destination_currency_name",
            "destination_network_name",
            "destination_network_token_standard",
            "destination_coin_is_native",
            "destination_coin_code",
            "amount",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "rate",
            "fee",
            "commission",
            "country",
            "state",
            "preliminary_reference",
            "provider",
            "payment_method",
            "external_order_id",
            "external_redirect_url",
        ]


class WithdrawalSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    shop_name: CharField = CharField(
        source="preliminary_transaction.shop.name",
        read_only=True,
    )
    owner_email: CharField = CharField(
        source="preliminary_transaction.shop.owner.email",
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
        read_only=True,
        normalize_output=True,
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    currency: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
    currency_id: ReadOnlyField = ReadOnlyField(
        source="currency.id",
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_fee",
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        normalize_output=True,
    )
    type: CharField = CharField(read_only=True)
    mock: BooleanField = BooleanField(read_only=True)
    network_explorer_url: CharField = CharField(
        source="currency.network.explorer_url",
        read_only=True,
    )

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "preliminary_transaction",
            "shop",
            "shop_name",
            "owner_email",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "currency_id",
            "amount",
            "address",
            "type",
            "status",
            "note",
            "fee",
            "commission",
            "mock",
            "transaction_hash",
            "network_explorer_url",
        ]


class ConversionSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    shop_name: CharField = CharField(
        source="preliminary_transaction.shop.name",
        read_only=True,
    )
    owner_email: CharField = CharField(
        source="preliminary_transaction.shop.owner.email",
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
        read_only=True,
        normalize_output=True,
    )
    currency: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
    converted_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_converted_amount",
        read_only=True,
        normalize_output=True,
    )
    destination_currency: CharField = CharField(
        source="destination_currency.name",
        read_only=True,
    )
    destination_network_token_standard = ReadOnlyField(
        source="destination_currency.network.token_standard",
    )
    destination_coin_is_native = ReadOnlyField(source="destination_currency.native")
    destination_coin_name = ReadOnlyField(source="destination_currency.coin.name")
    destination_coin_code = ReadOnlyField(source="destination_currency.coin.code")
    destination_currency_fiat = BooleanField(
        source="destination_currency.fiat",
        read_only=True,
    )

    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
        normalize_output=True,
    )
    status: CharField = CharField(
        source="get_status_display",
    )
    type: CharField = CharField(read_only=True)
    mock: BooleanField = BooleanField(read_only=True)

    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "shop_name",
            "owner_email",
            "reference",
            "preliminary_transaction",
            "amount",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "destination_currency_fiat",
            "converted_amount",
            "destination_currency",
            "destination_network_token_standard",
            "destination_coin_is_native",
            "destination_coin_name",
            "destination_coin_code",
            "commission",
            "type",
            "status",
            "mock",
        ]


class TransactionSerializer(BaseSerializer):
    payment: UUIDField = UUIDField(
        source="transaction_request.payment.pk",
        read_only=True,
    )
    currency: CharField = CharField(
        source="currency.name",
        read_only=True,
    )
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_fiat = BooleanField(source="currency.fiat", read_only=True)
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        source="standard_amount",
        read_only=True,
        normalize_output=True,
    )
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
        normalize_output=True,
    )
    type: CharField = CharField(read_only=True)
    mock: BooleanField = BooleanField(read_only=True)

    class Meta:
        model = Transaction
        fields = [
            *BaseSerializer.Meta.fields,
            "payment",
            "transaction_hash",
            "kyt_risk_score",
            "sender",
            "receiver",
            "amount",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "currency_fiat",
            "block_date",
            "type",
            "height",
            "fee",
            "mock",
        ]


class NetworkSerializer(BaseSerializer):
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


class BuyNetworkSerializer(Serializer):
    amount: FloatField = FloatField(
        min_value=0,
        max_value=1000,
    )
    hot_wallet_address: CharField = CharField()
    hot_wallet_pk: CharField = CharField()


class CurrencySerializer(ModelSerializer):
    coin: CharField = CharField(source="coin.code", read_only=True)
    network_token_standard = ReadOnlyField(source="network.token_standard")
    coin_is_native = BooleanField(source="native", read_only=True)
    coin_name = ReadOnlyField(source="coin.name")
    coin_code = ReadOnlyField(source="coin.code")
    fiat = BooleanField(read_only=True)
    network: CharField = CharField(source="network.name", read_only=True)
    fee = DecimalField(
        source="original_fee",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=4,
        read_only=True,
        normalize_output=True,
    )
    price = DecimalField(
        source="coin.standard_price",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=4,
        read_only=True,
        normalize_output=True,
    )

    class Meta:
        model = Currency
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "coin",
            "coin_name",
            "coin_code",
            "network_token_standard",
            "coin_is_native",
            "network",
            "fee",
            "price",
            "disable",
            "popular",
            "stable",
            "fiat",
            "convertable",
        ]


class PaymentPrivateKeySerializer(ModelSerializer):
    private_key = CharField(source="payment.wallet.private_key")

    class Meta:
        model = Payment
        fields = [
            "private_key",
        ]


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


class WalletSerializer(BaseSerializer):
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


class TotalCurrencyDepositStatsSerializer(Serializer):
    currency: CharField = CharField(source="currency_name")
    network_token_standard = ReadOnlyField()
    coin_is_native = BooleanField()
    coin_code = ReadOnlyField()
    percentage: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    value: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )


class TotalPreliminaryDepositStatsSerializer(Serializer):
    preliminary: CharField = CharField()
    percentage: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    value: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )


class TotalDepositStatsSerializer(Serializer):
    currency_shares = TotalCurrencyDepositStatsSerializer(many=True)
    preliminary_shares = TotalPreliminaryDepositStatsSerializer(many=True)


class TotalNetworkStatsSerializer(Serializer):
    network: CharField = CharField(source="network_name")
    fee = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    fee_percentage = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    commission = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )


class TotalBalanceStatsSerializer(Serializer):
    created_at: DateTimeField = DateTimeField()
    transaction_request_type: CharField = CharField()
    value: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
