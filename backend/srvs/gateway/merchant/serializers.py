import decimal

from backend.libs.changelly import (
    SupportedFlow,
)
from django.db import (
    transaction as db_transaction,
)
from django.shortcuts import (
    get_object_or_404,
)
from rest_framework.fields import (
    BooleanField,
    CharField,
    DateTimeField,
    DecimalField,
    EmailField,
    HiddenField,
    IntegerField,
    ReadOnlyField,
    RegexField,
    SerializerMethodField,
    SlugField,
    URLField,
    UUIDField,
)
from rest_framework.relations import (
    PrimaryKeyRelatedField,
)
from rest_framework.serializers import (
    CurrentUserDefault,
    ModelSerializer,
    Serializer,
)
from rest_framework.validators import (
    UniqueValidator,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.changelly import (
    changelly,
)
from backend.srvs.gateway.core.exceptions import (
    CurrencyDoesNotExist,
    DuplicateSubscriptionCustomerException,
    InvalidAddress,
    InvalidCountryError,
    InvalidStateError,
    SelfUserNotAllowed,
    StateIsRequiredError,
    StateMustOnlySetForUSError,
    UserDoesNotExist,
)
from backend.srvs.gateway.core.models import (
    Conversion,
    Currency,
    DonationLink,
    FiatPayment,
    Hook,
    Invoice,
    MassWithdrawal,
    Member,
    Payment,
    PosLink,
    PreliminaryTransaction,
    ReferralLink,
    Shop,
    ShopCurrency,
    ShopIP,
    ShopToken,
    ShopWallet,
    Subscription,
    SubscriptionCustomer,
    User,
    Withdrawal,
    address_validator,
)
from backend.srvs.gateway.core.serializers import (
    BaseSerializer,
    WithOTPSerializer,
)
from backend.srvs.gateway.core.settings import (
    CRYPTO_MAX_DIGITS,
    FIX_FIAT_PAYMENT_DESTINATION_CURRENCY,
    PRICE_MAX_DIGITS,
    ROUND_DECIMAL,
    SHOP_NAME_REGEX_VALIDATOR_STRING,
)


class UserContactUs(Serializer):
    name = CharField(write_only=True)
    phone = CharField(write_only=True)


class ShopTokenSerializer(ModelSerializer):
    token: CharField = CharField(source="key", read_only=True)
    created: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = ShopToken
        fields = [
            "token",
            "created",
        ]

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        shop: Shop = get_object_or_404(Shop, id=shop_pk)

        validated_data["shop"] = shop
        validated_data["user_id"] = shop.owner_id
        return super().create(validated_data)


class ShopSerializer(BaseSerializer):
    owner = HiddenField(default=CurrentUserDefault())
    name: RegexField = RegexField(SHOP_NAME_REGEX_VALIDATOR_STRING, required=False)
    active: BooleanField = BooleanField(required=False)
    webhook_url: URLField = URLField(max_length=500, required=False)
    auto_convert_currency_name = CharField(
        source="auto_convert_currency.name",
        read_only=True,
    )
    hmac_secret: CharField = CharField(read_only=True)
    membership: SerializerMethodField = SerializerMethodField(read_only=True)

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
            "hmac_secret",
            "membership",
            "popular_enabled",
            "stable_enabled",
            "other_enabled",
            "success_url",
            "cancel_url",
        ]

    def get_membership(self: Self, obj: Shop) -> dict | None:
        user: User = self.context["request"].user
        membership = obj.member_set.filter(user__id=user.id)
        if membership.exists():
            return MemberSerializer(membership.first()).data
        return None


class DefaultShopSerializer(ShopSerializer):
    tokens: ShopTokenSerializer = ShopTokenSerializer(source="all_tokens", many=True)

    class Meta:
        model = Shop
        fields = [
            *ShopSerializer.Meta.fields,
            "tokens",
        ]


class UserSerializer(ModelSerializer):
    default_shop: DefaultShopSerializer = DefaultShopSerializer(read_only=True)
    status: CharField = CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "company",
            "default_shop",
            "status",
            "timezone",
        ]
        read_only_fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "company",
            "phone",
            "default_shop",
            "status",
        ]


class ShopBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        rounding=decimal.ROUND_DOWN,
    )
    currency_name: ReadOnlyField = ReadOnlyField()
    currency_disable: ReadOnlyField = ReadOnlyField(allow_null=True)
    network_token_standard: ReadOnlyField = ReadOnlyField()
    coin_is_native = BooleanField(read_only=True)
    coin_name: ReadOnlyField = ReadOnlyField()
    coin_code: ReadOnlyField = ReadOnlyField()
    currency_fiat: ReadOnlyField = ReadOnlyField()
    value: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
        allow_null=True,
    )
    percentage = DecimalField(
        max_digits=5,
        decimal_places=2,
        allow_null=True,
        default=decimal.Decimal(0),
        normalize_output=True,
    )


class ShopEstimatedBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        rounding=decimal.ROUND_DOWN,
    )


class ShopTotalInvoicesDigestSerializer(Serializer):
    all_time = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    last_month = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    last_week = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    today = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )


class ShopCurrencySerializer(BaseSerializer):
    id = UUIDField(source="currency.id", read_only=True)
    name = CharField(source="currency.name", read_only=True)
    network_name = ReadOnlyField(source="currency.network.name", allow_null=True)
    network_token_standard = ReadOnlyField(
        source="currency.network.token_standard",
        allow_null=True,
    )
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    payment_allowed = BooleanField(source="currency.payment_allowed", read_only=True)
    popular = CharField(source="currency.popular", read_only=True)
    stable = CharField(source="currency.stable", read_only=True)
    fiat = BooleanField(source="currency.fiat", read_only=True)
    convertable = BooleanField(source="currency.convertable", read_only=True)
    fee = DecimalField(
        source="currency.standard_fee",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    price = DecimalField(
        source="currency.coin.standard_price",
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )

    class Meta:
        model = ShopCurrency
        fields = [
            "id",
            "name",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "popular",
            "stable",
            "active",
            "auto_convert",
            "fiat",
            "convertable",
            "commission_paid_by_user",
            "fee_paid_by_user",
            "fee",
            "price",
            "payment_allowed",
        ]


class InvoiceSerializer(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    network_name = ReadOnlyField(source="currency.network.name")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    reference: CharField = CharField(read_only=True)
    payment_created_at: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = Invoice
        fields = [
            *BaseSerializer.Meta.fields,
            "amount",
            "currency",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "order_description",
            "order_id",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "reference",
            "payment_created_at",
            "success_url",
            "cancel_url",
        ]

    def create(self: Self, validated_data):
        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        validated_data["method"] = Invoice.Method.ONLINE
        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals
        return super().create(validated_data)


class BasePaymentSerializer(BaseSerializer):
    class Meta:
        model = Payment

    def create(self: Self, validated_data):
        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        validated_data[
            "preliminary_transaction"
        ] = PreliminaryTransaction.objects.create(
            shop=Shop.objects.get(
                id=self.context["view"].kwargs["shop_pk"],
            ),
        )

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals

        validated_data["type"] = Payment.Type.PAYMENT
        return super().create(validated_data)


class PaymentSerializer(BasePaymentSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    network_name = ReadOnlyField(source="network_")
    network_token_standard = ReadOnlyField(source="network_token_standard_")
    coin_is_native = BooleanField(source="coin_is_native_", read_only=True)
    coin_name = ReadOnlyField(source="coin_name_")
    coin_code = ReadOnlyField(source="coin_code_")
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None)
    commission_paid_by_user: BooleanField = BooleanField(default=None)
    order_id: CharField = CharField(default=None)
    order_description: CharField = CharField(default=None)

    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)
    address: CharField = CharField(source="wallet_address_", read_only=True)
    network_explorer_url: CharField = CharField(
        source="network_explorer_url_",
        read_only=True,
    )
    invoice_amount: DecimalField = DecimalField(
        source="invoice_standard_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    invoice_coin_code = ReadOnlyField(source="invoice_coin_code_")
    invoice_network_token_standard = ReadOnlyField(
        source="invoice_network_token_standard_",
    )
    invoice_coin_is_native = ReadOnlyField(source="invoice_coin_is_native_")
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    deposit_hash: CharField = CharField(source="deposit_hash_", read_only=True)
    deposit_block_date: DateTimeField = DateTimeField(
        source="deposit_block_date_",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        source="standard_commission_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    preliminary_model: CharField = CharField(
        source="preliminary_model_",
        read_only=True,
    )
    preliminary_reference: CharField = CharField(
        source="preliminary_reference_",
        read_only=True,
    )

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "order_id",
            "order_description",
            "status",
            "address",
            "network_explorer_url",
            "currency",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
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
            "invoice_amount",
            "invoice_coin_code",
            "invoice_network_token_standard",
            "invoice_coin_is_native",
            "success_url",
            "cancel_url",
        ]


class FiatPaymentSerializer(ModelSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    destination_currency: CharField = CharField(
        source="destination_currency.name",
        required=True,
    )
    destination_currency_name = ReadOnlyField(source="destination_currency_name_")
    destination_network_name = ReadOnlyField(source="destination_network_")
    destination_network_token_standard = ReadOnlyField(
        source="destination_network_token_standard_",
    )
    destination_coin_is_native = BooleanField(
        source="destination_coin_is_native_",
        read_only=True,
    )
    destination_coin_code = ReadOnlyField(source="destination_coin_code_")
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None)
    commission_paid_by_user: BooleanField = BooleanField(default=None)
    order_id: CharField = CharField(default=None, allow_null=True, allow_blank=True)
    order_description: CharField = CharField(
        default=None,
        allow_null=True,
        allow_blank=True,
    )
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        source="standard_commission_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    preliminary_reference: CharField = CharField(
        source="preliminary_reference_",
        read_only=True,
    )
    provider: ReadOnlyField = ReadOnlyField()
    payment_method: ReadOnlyField = ReadOnlyField()
    external_redirect_url: ReadOnlyField = ReadOnlyField()
    external_order_id: ReadOnlyField = ReadOnlyField()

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
            "received_amount",
            "outcome_amount",
        ]

    def __init__(self, *args, **kwargs) -> None:
        super().__init__(*args, **kwargs)

        if FIX_FIAT_PAYMENT_DESTINATION_CURRENCY:
            self.fields["destination_currency"] = CharField(
                read_only=True,
                source="destination_currency.name",
            )

    @staticmethod
    def validate(data):
        country = data["country"]

        is_country_valid = False
        states_of_us = []
        countries = changelly.countries(SupportedFlow.BUY)
        for country_data in countries:
            country_code = country_data["code"]
            if country == country_code:
                is_country_valid = True

            if country_code == "US":
                states_of_us = country_data["states"]

            if is_country_valid and states_of_us:
                break

        if not is_country_valid:
            raise InvalidCountryError

        state = data.get("state")
        if country == "US":
            if state is None:
                raise StateIsRequiredError

            is_state_valid = False
            for state_data in states_of_us:
                state_code = state_data["code"]

                if state == state_code:
                    is_state_valid = True
                    break

            if not is_state_valid:
                raise InvalidStateError

        else:
            if state is not None:
                raise StateMustOnlySetForUSError

        return data

    def create(self: Self, validated_data):
        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        destination_currency_data: dict = validated_data.pop(
            "destination_currency",
            None,
        )
        if destination_currency_data:
            destination_currency_name: str = destination_currency_data.pop("name")

            try:
                destination_currency: Currency = Currency.objects.get(
                    name=destination_currency_name,
                )
            except Currency.DoesNotExist:
                raise CurrencyDoesNotExist
            else:
                validated_data["destination_currency"] = destination_currency

        validated_data["currency"] = currency
        validated_data[
            "preliminary_transaction"
        ] = PreliminaryTransaction.objects.create(
            shop=Shop.objects.get(
                id=self.context["view"].kwargs["shop_pk"],
            ),
        )

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals

        return super().create(validated_data)


class CountrySerializer(Serializer):
    name: CharField = CharField(read_only=True)
    code: CharField = CharField(read_only=True)


class FiatPaymentCountriesSerializer(Serializer):
    count: IntegerField = IntegerField()
    next: URLField = URLField()
    previous: URLField = URLField()
    results: CountrySerializer = CountrySerializer(many=True)


class PaymentExportSerializer(BasePaymentSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount_",
        normalize_output=True,
        read_only=True,
    )
    currency = ReadOnlyField(source="currency_")
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None)
    commission_paid_by_user: BooleanField = BooleanField(default=None)
    order_id: CharField = CharField(default=None)
    order_description: CharField = CharField(default=None)
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)
    address: CharField = CharField(source="wallet_address_", read_only=True)
    invoice_amount: DecimalField = DecimalField(
        source="invoice_standard_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    received_amount: DecimalField = DecimalField(
        source="standard_received_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    outcome_amount: DecimalField = DecimalField(
        source="standard_outcome_amount_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    deposit_hash: CharField = CharField(source="deposit_hash_", read_only=True)
    fee: DecimalField = DecimalField(
        source="standard_fee_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        source="standard_commission_",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )

    class Meta:
        model = Payment
        fields = [
            "created_at",
            "modified_at",
            "reference",
            "order_id",
            "order_description",
            "status",
            "address",
            "currency",
            "amount",
            "received_amount",
            "outcome_amount",
            "rate",
            "fee",
            "commission",
            "invoice_amount",
            "fixed_rate",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "deposit_hash",
        ]


class PaymentHookSerializer(BasePaymentSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    network_name = ReadOnlyField(source="currency.network.name")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=None)
    commission_paid_by_user: BooleanField = BooleanField(default=None)
    order_id: CharField = CharField(default=None)
    order_description: CharField = CharField(default=None)

    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)
    address: CharField = CharField(source="wallet.address", read_only=True)
    network_explorer_url: CharField = CharField(
        source="currency.network.explorer_url",
        read_only=True,
    )
    invoice_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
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
    rate: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    deposit_hash: CharField = CharField(read_only=True)
    deposit_block_date: DateTimeField = DateTimeField(read_only=True)
    fee: DecimalField = DecimalField(
        source="standard_fee",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        source="standard_commission",
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    preliminary_model: CharField = CharField(read_only=True)
    preliminary_reference: CharField = CharField(
        source="preliminary_transaction.reference",
        read_only=True,
    )

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "order_id",
            "order_description",
            "status",
            "address",
            "network_explorer_url",
            "currency",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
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
            "invoice_amount",
            "success_url",
            "cancel_url",
        ]


class BaseWithdrawalSerializer(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    address: CharField = CharField(
        max_length=100,
        required=True,
    )
    transaction_hash: CharField = CharField(read_only=True)
    network_explorer_url: CharField = CharField(
        source="currency.network.explorer_url",
        read_only=True,
    )
    shop: UUIDField = UUIDField(
        source="preliminary_transaction.shop",
        read_only=True,
    )
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
        normalize_output=True,
    )

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "amount",
            "address",
            "transaction_hash",
            "network_explorer_url",
            "status",
            "fee",
            "commission",
        ]


class WithdrawalSerializer(BaseWithdrawalSerializer):
    class Meta(BaseWithdrawalSerializer.Meta):
        fields = [
            *BaseWithdrawalSerializer.Meta.fields,
        ]

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        # validate address
        if not currency.fiat:
            address = validated_data["address"]
            coin_code = currency.network.native_coin.code
            if coin_code != "TON":
                if not address_validator.validate(address, coin_code):
                    raise InvalidAddress("Your address is invalid")

        validated_data["currency"] = currency

        preliminary_transaction = PreliminaryTransaction.objects.create(
            shop_id=shop_pk,
        )
        validated_data["preliminary_transaction"] = preliminary_transaction

        validated_data["type"] = Withdrawal.Type.WITHDRAW

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals
        return super().create(validated_data)


class WithdrawalSerializerWithOTP(WithdrawalSerializer, WithOTPSerializer):
    note: CharField = CharField(
        max_length=1000,
        required=False,
        allow_blank=True,
    )

    class Meta(BaseWithdrawalSerializer.Meta):
        fields = [
            *BaseWithdrawalSerializer.Meta.fields,
            *WithOTPSerializer.Meta.fields,
            "note",
        ]

    def create(self: Self, validated_data):
        validated_data["check_shop_wallet"] = True
        instance = super().create(validated_data)
        return instance


class AffiliateWithdrawalSerializer(
    BaseWithdrawalSerializer,
    WithOTPSerializer,
):
    currency: CharField = CharField(source="currency.name", read_only=True)

    class Meta(BaseWithdrawalSerializer.Meta):
        fields = [
            *BaseWithdrawalSerializer.Meta.fields,
            *WithOTPSerializer.Meta.fields,
        ]

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")

        currency: Currency = Currency.objects.get(name="USDTTRC20")
        preliminary_transaction = PreliminaryTransaction.objects.create(
            shop_id=shop_pk,
        )

        validated_data["currency"] = currency
        validated_data["preliminary_transaction"] = preliminary_transaction
        validated_data["type"] = Withdrawal.Type.AFFILIATE_WITHDRAW
        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals
        return super().create(validated_data)


class MassWithdrawalSerializer(WithOTPSerializer, BaseSerializer):
    withdrawals: BaseWithdrawalSerializer = BaseWithdrawalSerializer(many=True)
    shop: UUIDField = UUIDField(read_only=True)
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(read_only=True)

    class Meta:
        model = MassWithdrawal
        fields = [
            *WithOTPSerializer.Meta.fields,
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "withdrawals",
            "status",
        ]

    def create(self: Self, validated_data):
        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )
        with db_transaction.atomic():
            withdrawals = validated_data.pop("withdrawals")
            mass_withdrawal: MassWithdrawal = super().create(validated_data)

            for withdrawal in withdrawals:
                try:
                    currency: Currency = Currency.objects.get(
                        name=withdrawal["currency"]["name"],
                    )
                except Currency.DoesNotExist:
                    raise CurrencyDoesNotExist

                amount = withdrawal["standard_amount"] * 10**currency.coin.decimals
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


class ConversionSerializer(BaseSerializer):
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
    destination_currency: CharField = CharField(
        source="destination_currency.name",
        required=True,
    )
    destination_network_token_standard = ReadOnlyField(
        source="destination_currency.network.token_standard",
    )
    destination_coin_is_native = ReadOnlyField(
        source="destination_currency.native",
    )
    destination_coin_name = ReadOnlyField(source="destination_currency.coin.name")
    destination_coin_code = ReadOnlyField(source="destination_currency.coin.code")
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
        normalize_output=True,
    )
    status: CharField = CharField(read_only=True)
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_fee",
        read_only=True,
        normalize_output=True,
    )
    commission: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_commission",
        read_only=True,
        normalize_output=True,
    )
    type: CharField = CharField(read_only=True)

    class Meta:
        model = Conversion
        fields = [
            *BaseSerializer.Meta.fields,
            "amount",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "destination_currency",
            "destination_network_token_standard",
            "destination_coin_is_native",
            "destination_coin_name",
            "destination_coin_code",
            "converted_amount",
            "shop",
            "reference",
            "status",
            "fee",
            "commission",
            "type",
        ]

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist
        validated_data["currency"] = currency

        destination_currency_name = validated_data.pop(
            "destination_currency",
        ).pop("name")
        try:
            destination_currency: Currency = Currency.objects.get(
                name=destination_currency_name,
            )
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist
        validated_data["destination_currency"] = destination_currency

        preliminary_transaction = PreliminaryTransaction.objects.create(
            shop_id=shop_pk,
        )
        validated_data["preliminary_transaction"] = preliminary_transaction

        validated_data["type"] = Conversion.Type.MANUAL_CONVERT
        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals
        return super().create(validated_data)


class AffiliateStatsSerializer(Serializer):
    balance: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    total: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    expected: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    referral_count: IntegerField = IntegerField()
    referral_link: CharField = CharField()


class AffiliateReferralSerializer(Serializer):
    level: IntegerField = IntegerField()
    email: CharField = CharField()
    transaction_count: IntegerField = IntegerField()
    total_amount: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )


class ReferralLinkSerializer(ModelSerializer):
    slug: SlugField = SlugField(
        required=True,
        validators=[
            UniqueValidator(
                queryset=ReferralLink.objects.all(),
                message="This value have been chosen by someone else, "
                "please pick another.",
            ),
        ],
    )
    created_at: DateTimeField = DateTimeField(read_only=True)
    earnings: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        read_only=True,
        normalize_output=True,
    )
    registrations_count: IntegerField = IntegerField(read_only=True)
    visited_count: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = ReferralLink
        fields = [
            *BaseSerializer.Meta.fields,
            "default",
            "name",
            "page",
            "slug",
            "earnings",
            "registrations_count",
            "visited_count",
        ]

    def create(self: Self, validated_data):
        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )
        return ReferralLink.objects.create(**validated_data)


class MemberSerializer(BaseSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    user: EmailField = EmailField()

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

    def validate_user(self: Self, value: str) -> User:
        try:
            user: User = User.objects.get(email=value)
        except User.DoesNotExist:
            raise UserDoesNotExist

        if self.context["request"].user == user:
            raise SelfUserNotAllowed

        return user

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs.get("shop_pk")
        validated_data["shop_id"] = shop_pk
        return super().create(validated_data)


class DonationLinkSerializer(BaseSerializer):
    shop: UUIDField = UUIDField(read_only=True)
    visited_count: IntegerField = IntegerField(read_only=True)
    transactions_count: IntegerField = IntegerField(read_only=True)
    reference: CharField = CharField(read_only=True)
    active: BooleanField = BooleanField(required=False)

    class Meta:
        model = DonationLink
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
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
            "success_url",
            "cancel_url",
        ]

    def create(self: Self, validated_data):
        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )
        return super().create(validated_data)


class PosLinkSerializer(BaseSerializer):
    shop: UUIDField = UUIDField(read_only=True)
    reference: CharField = CharField(read_only=True)

    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "shop",
            "slug",
            "success_url",
            "cancel_url",
        ]

    def create(self: Self, validated_data):
        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )
        return super().create(validated_data)


class SubscriptionCustomerSerializer(BaseSerializer):
    class Meta:
        model = SubscriptionCustomer
        fields = [
            "id",
            "email",
            "active",
        ]
        read_only_fields = [
            "active",
        ]


class SubscriptionSerializer(BaseSerializer):
    customers: SubscriptionCustomerSerializer = SubscriptionCustomerSerializer(
        source="existing_customers",
        many=True,
        required=False,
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
    shop: UUIDField = UUIDField(read_only=True)
    customers_count: IntegerField = IntegerField(
        source="existing_customers_count",
        read_only=True,
    )
    reference: CharField = CharField(read_only=True)
    active: BooleanField = BooleanField(required=False)

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "reference",
            "interval_day",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "amount",
            "title",
            "order_id",
            "order_description",
            "active",
            "customers",
            "customers_count",
            "success_url",
            "cancel_url",
        ]

    def create(self: Self, validated_data):
        customers = validated_data.pop("existing_customers", None)

        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist
        validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals

        with db_transaction.atomic():
            subscription = super().create(validated_data)

            if customers:
                for customer in customers:
                    SubscriptionCustomer.objects.create(
                        email=customer["email"],
                        subscription=subscription,
                    )

        return subscription

    def update(self: Self, instance: Subscription, validated_data):
        customers = validated_data.pop("existing_customers", None)

        currency: dict | None = validated_data.pop("currency", None)
        if currency:
            currency_name = currency.get("name")
            try:
                currency: Currency = Currency.objects.get(name=currency_name)
            except Currency.DoesNotExist:
                raise CurrencyDoesNotExist
            else:
                validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount", None)
        if amount:
            currency: Currency = validated_data.get("currency", instance.currency)
            validated_data["amount"] = amount * 10**currency.coin.decimals

        subscription = super().update(instance, validated_data)
        if customers is None:
            return subscription

        SubscriptionCustomer.objects.filter(
            subscription=subscription,
        ).update(is_deleted=True)
        for customer in customers:
            try:
                SubscriptionCustomer.objects.create(
                    email=customer["email"],
                    subscription=subscription,
                )
            except DuplicateSubscriptionCustomerException:
                SubscriptionCustomer.objects.filter(
                    email=customer["email"],
                    subscription=subscription,
                ).update(is_deleted=False)
        return subscription


class InviteSubscriptionCustomerSerializer(Serializer):
    email: EmailField = EmailField(max_length=256)
    subscription: UUIDField = UUIDField(read_only=True)
    id: UUIDField = UUIDField(read_only=True)


class DailyDepositCurrencySerializer(Serializer):
    currency_name = CharField()
    coin_code = CharField()
    coin_name = CharField()
    network_token_standard = CharField()
    coin_is_native = BooleanField()
    value = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )
    percentage = DecimalField(
        max_digits=5,
        decimal_places=2,
        normalize_output=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=6,
        normalize_output=True,
    )


class PeriodicallyDepositSerializer(Serializer):
    created_at = DateTimeField()
    amount = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=2,
        normalize_output=True,
    )


class AffiliateDepositSerializer(Serializer):
    reference: CharField = CharField()
    created_at: DateTimeField = DateTimeField()
    estimated_amount: DecimalField = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    email: CharField = CharField()
    level: IntegerField = IntegerField()


class ShopWalletSerializer(WithOTPSerializer):
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(read_only=True)
    currency: CharField = CharField(source="currency.name", required=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)

    class Meta:
        model = ShopWallet
        fields = [
            *WithOTPSerializer.Meta.fields,
            *BaseSerializer.Meta.fields,
            "shop",
            "currency",
            "coin_code",
            "coin_name",
            "network_token_standard",
            "coin_is_native",
            "address",
        ]
        read_only_fields = [
            "shop",
        ]

    def create(self: Self, validated_data):
        shop_pk = self.context["view"].kwargs["shop_pk"]
        currency: Currency = get_object_or_404(
            Currency,
            name=validated_data["currency"]["name"],
        )

        validated_data["shop"] = get_object_or_404(Shop, pk=shop_pk)
        validated_data["currency"] = currency
        return super().create(validated_data)


class ShopIPSerializer(WithOTPSerializer):
    status: CharField = CharField(read_only=True)

    class Meta:
        model = ShopIP
        fields = [
            *WithOTPSerializer.Meta.fields,
            *BaseSerializer.Meta.fields,
            "shop",
            "address",
            "status",
        ]
        read_only_fields = [
            "shop",
        ]

    def create(self: Self, validated_data):
        validated_data["shop"] = Shop.objects.get(
            id=self.context["view"].kwargs["shop_pk"],
        )
        return super().create(validated_data)


class HookSerializer(BaseSerializer):
    class Meta:
        model = Hook
        fields = [
            *BaseSerializer.Meta.fields,
            "webhook_url",
            "status",
            "payload",
        ]
        read_only_fields = [
            *BaseSerializer.Meta.fields,
            "webhook_url",
            "status",
            "payload",
        ]
