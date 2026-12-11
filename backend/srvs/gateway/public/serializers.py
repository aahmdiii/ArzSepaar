from django.db.models import (
    Count,
    Sum,
)
from rest_framework.fields import (
    BooleanField,
    CharField,
    ChoiceField,
    DateTimeField,
    DecimalField,
    FloatField,
    ReadOnlyField,
    SerializerMethodField,
    UUIDField,
)
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.exceptions import (
    CurrencyDoesNotExist,
    DonationInactive,
    DonationLinkDoesNotExist,
    PosLinkDoesNotExist,
    SubscriptionCustomerDoesNotExist,
)
from backend.srvs.gateway.core.models import (
    Currency,
    DonationLink,
    FiatPayment,
    Payment,
    PosLink,
    ShopCurrency,
    Subscription,
    SubscriptionCustomer,
    Transaction,
)
from backend.srvs.gateway.core.serializers import (
    BaseInvoiceSerializer,
    BaseSerializer,
)
from backend.srvs.gateway.core.settings import (
    CRYPTO_MAX_DIGITS,
    ROUND_DECIMAL,
)
from backend.srvs.gateway.merchant.serializers import (
    FiatPaymentSerializer as BaseFiatPaymentSerializer,
)


class BaseShopCurrencySerializer(BaseSerializer):
    currency_id = ReadOnlyField(source="currency.id")
    network_name = ReadOnlyField(source="currency.network.name", allow_null=True)
    fiat = ReadOnlyField(source="currency.fiat")
    network_token_standard = ReadOnlyField(
        source="currency.network.token_standard",
        allow_null=True,
    )
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    currency_name = ReadOnlyField(source="currency.name")
    name = CharField(source="currency.name")
    currency_popular = CharField(source="currency.popular", read_only=True)
    currency_stable = CharField(source="currency.stable", read_only=True)

    class Meta:
        model = ShopCurrency
        fields = [
            "currency_id",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "fiat",
            "coin_name",
            "coin_code",
            "currency_name",
            "name",
            "active",
            "currency_popular",
            "currency_stable",
        ]


class BaseShopInfoSerializer(ModelSerializer):
    shop_name: CharField = CharField(
        source="shop.name",
        read_only=True,
    )
    shop_active: BooleanField = BooleanField(
        source="shop.active",
        read_only=True,
    )
    shop_currencies = BaseShopCurrencySerializer(
        source="shop.enabled_currencies",
        many=True,
        read_only=True,
    )

    class Meta(BaseInvoiceSerializer.Meta):
        fields = [
            "shop_name",
            "shop_active",
            "shop_currencies",
        ]


class InvoiceSerializer(BaseInvoiceSerializer, BaseShopInfoSerializer):
    amount: DecimalField = DecimalField(
        source="standard_amount",
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    amount_value: DecimalField = DecimalField(
        source="standard_amount_value",
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    payment_created_at: DateTimeField = DateTimeField(read_only=True)
    payment_id: UUIDField = UUIDField(read_only=True, allow_null=True)

    class Meta(BaseInvoiceSerializer.Meta):
        fields = [
            *BaseInvoiceSerializer.Meta.fields,
            *BaseShopInfoSerializer.Meta.fields,
            "amount_value",
            "payment_created_at",
            "payment_id",
        ]


class InvoiceGeneratePaymentSerializer(BaseSerializer):
    currency: CharField = CharField(source="currency.name", required=True)

    reference: CharField = CharField(read_only=True)
    order_id: CharField = CharField(read_only=True)
    order_description: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(
        source="currency.coin.code",
        read_only=True,
    )
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    network_name: CharField = CharField(
        source="currency.network.name",
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        source="standard_amount",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
        normalize_output=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
        normalize_output=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    due_date: DateTimeField = DateTimeField(source="standard_due_date", read_only=True)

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
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "network_name",
            "amount",
            "fee",
            "due_date",
        ]

    def create(self: Self, validated_data) -> Payment:
        invoice_id = self.context["view"].kwargs["invoice_pk"]

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["preliminary_transaction_id"] = invoice_id
        validated_data["currency"] = currency
        validated_data["type"] = Payment.Type.INVOICE_PAYMENT

        return super().create(validated_data)


class DonationGeneratePayment(BaseSerializer):
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", required=True)
    reference: CharField = CharField(read_only=True)
    status: CharField = CharField(
        source="get_status_display",
        read_only=True,
    )
    coin_code: CharField = CharField(
        source="currency.coin.code",
        read_only=True,
    )
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    network_name: CharField = CharField(
        source="currency.network.name",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
        normalize_output=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    due_date: DateTimeField = DateTimeField(source="standard_due_date", read_only=True)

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
            "network_token_standard",
            "coin_is_native",
            "coin_code",
            "coin_name",
            "network_name",
            "amount",
            "fee",
            "due_date",
        ]

    def create(self: Self, validated_data) -> Payment:
        donation_slug = self.context["view"].kwargs["donation_slug"]
        try:
            donation: DonationLink = DonationLink.objects.get(
                slug=donation_slug,
            )
        except DonationLink.DoesNotExist:
            raise DonationLinkDoesNotExist

        if not donation.active:
            raise DonationInactive

        validated_data["preliminary_transaction"] = donation

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals

        validated_data["type"] = Payment.Type.DONATION_PAYMENT

        return super().create(validated_data)


class PosGeneratePayment(BaseSerializer):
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
        normalize_output=True,
    )
    standard_amount: DecimalField = DecimalField(
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
        normalize_output=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    due_date: DateTimeField = DateTimeField(source="standard_due_date", read_only=True)

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "id",
            "address",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "reference",
            "status",
            "amount",
            "standard_amount",
            "fee",
            "due_date",
        ]

    def create(self: Self, validated_data) -> Payment:
        pos_link_slug = self.context["view"].kwargs["pos_slug"]
        try:
            pos_link: PosLink = PosLink.objects.get(slug=pos_link_slug)
        except PosLink.DoesNotExist:
            raise PosLinkDoesNotExist

        validated_data["preliminary_transaction"] = pos_link

        currency_name = validated_data.pop("currency").pop("name")
        try:
            currency: Currency = Currency.objects.get(name=currency_name)
        except Currency.DoesNotExist:
            raise CurrencyDoesNotExist

        validated_data["currency"] = currency

        amount = validated_data.pop("standard_amount")
        validated_data["amount"] = amount * 10**currency.coin.decimals

        validated_data["type"] = Payment.Type.POS_PAYMENT

        return super().create(validated_data)


class SubscriptionCustomerGeneratePayment(BaseSerializer):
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
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    network: CharField = CharField(
        source="currency.network.name",
        read_only=True,
    )
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        read_only=True,
        normalize_output=True,
    )
    address: CharField = CharField(source="wallet.address", read_only=True)
    email: CharField = CharField(
        source="subscription_customer.email",
        read_only=True,
    )
    subscription: UUIDField = UUIDField(
        source="subscription_customer.subscription.id",
        read_only=True,
    )

    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "id",
            "address",
            "reference",
            "status",
            "coin",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "network",
            "currency",
            "amount",
            "fee",
            "email",
            "subscription",
        ]

    def create(self: Self, validated_data) -> Payment:
        subscription_customer_id = self.context["view"].kwargs[
            "subscription_customer_pk"
        ]
        try:
            subscription_customer: SubscriptionCustomer = (
                SubscriptionCustomer.objects.get(pk=subscription_customer_id)
            )
        except SubscriptionCustomer.DoesNotExist:
            raise SubscriptionCustomerDoesNotExist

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


class PaymentSerializer(BaseSerializer):
    reference: CharField = CharField()
    shop_name: CharField = CharField(
        source="preliminary_transaction.shop.name",
        read_only=True,
    )
    shop_active: BooleanField = BooleanField(
        source="preliminary_transaction.shop.active",
        read_only=True,
    )
    shop_currencies = BaseShopCurrencySerializer(
        source="preliminary_transaction.shop.enabled_currencies",
        many=True,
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
        normalize_output=True,
    )
    amount_value: DecimalField = DecimalField(
        source="standard_amount_value",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)
    network_name = ReadOnlyField(source="currency.network.name")
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    address: CharField = CharField(source="wallet.address")
    due_date: DateTimeField = DateTimeField(source="standard_due_date", read_only=True)
    default_referral_slug: CharField = CharField(allow_null=True)
    success_url: CharField = CharField(allow_null=True, read_only=True)
    cancel_url: CharField = CharField(allow_null=True, read_only=True)
    # Checkout payment page: optional "amount breakdown" (base cost vs. service
    # fee, or "shop covers all fees"). Additive, read-only: existing consumers
    # of this endpoint are unaffected.
    # `fee` and `commission` are nominal values multiplied by the deposit count
    # (N): standard_fee/standard_commission scale by N for MULTIPLE payments
    # with several partial deposits. After the payment is confirmed, the final
    # figures are `received_amount` / `outcome_amount` / `commission_charged`.
    fee: DecimalField = DecimalField(
        source="standard_fee",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        normalize_output=True,
        read_only=True,
    )
    commission: DecimalField = DecimalField(
        source="standard_commission",
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        normalize_output=True,
        read_only=True,
    )
    fee_paid_by_user: BooleanField = BooleanField(read_only=True)
    commission_paid_by_user: BooleanField = BooleanField(read_only=True)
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
    commission_charged = SerializerMethodField()

    def get_commission_charged(self: Self, obj: Payment) -> str | None:
        # Actual ArzSepaar commission, derived from the identity
        #   received - outcome - (fee + extra_fee) * N = commission.
        # Returned only when the decomposition is exact, otherwise None.
        # See extract_internal_transactions in core/models.py: when
        # payment.fee == 0 it falls back to real_fee_lower_than_block_date()
        # per deposit (or skips the deposit if that is 0 too), so the identity
        # does not hold and we must not guess, hence the `fee > 0` guard.
        if not obj.confirmed_at or obj.fee <= 0:
            return None

        deposits = obj.transactions.filter(
            type__in=(
                Transaction.Type.DEPOSIT,
                Transaction.Type.MANUAL_COLLECT,
            ),
            currency=obj.currency,
        ).aggregate(total=Sum("amount"), count=Count("id"))
        # Deposits in another currency break the identity.
        if not deposits["count"] or deposits["total"] != obj.received_amount:
            return None

        outcome = obj.outcome_amount
        if outcome <= 0:
            return None

        charged = (
            deposits["total"]
            - outcome
            - (obj.fee + obj.extra_fee) * deposits["count"]
        )
        if charged < 0:
            return None

        return DecimalField(
            max_digits=CRYPTO_MAX_DIGITS,
            decimal_places=ROUND_DECIMAL,
            normalize_output=True,
        ).to_representation(obj.standardize_crypto(charged))

    class Meta:
        model = Payment
        fields = [
            "id",
            "address",
            "reference",
            "shop_name",
            "shop_active",
            "shop_currencies",
            "order_id",
            "order_description",
            "status",
            "amount",
            "amount_value",
            "currency",
            "network_name",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "due_date",
            "default_referral_slug",
            "success_url",
            "cancel_url",
            "fee",
            "commission",
            "fee_paid_by_user",
            "commission_paid_by_user",
            "received_amount",
            "outcome_amount",
            "commission_charged",
        ]


class FiatPaymentOfferSerializer(Serializer):
    method: ReadOnlyField = ReadOnlyField()
    method_name: ReadOnlyField = ReadOnlyField()
    fee: DecimalField = DecimalField(
        decimal_places=ROUND_DECIMAL,
        max_digits=CRYPTO_MAX_DIGITS,
        normalize_output=True,
        read_only=True,
    )


class FiatPaymentProviderSerializer(Serializer):
    code: ReadOnlyField = ReadOnlyField(source="provider_code")
    offers: FiatPaymentOfferSerializer = FiatPaymentOfferSerializer(many=True)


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
    offers: SerializerMethodField = SerializerMethodField()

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
            "offers",
            "provider",
            "payment_method",
            "external_order_id",
            "external_redirect_url",
        ]

    @staticmethod
    def get_offers(obj):
        if obj.external_order_id:
            return []

        return obj.external_offers


class FiatPaymentPaySerializer(ModelSerializer):
    provider: ChoiceField = ChoiceField(choices=FiatPayment.Provider.choices)
    payment_method: ChoiceField = ChoiceField(choices=FiatPayment.PaymentMethod.choices)
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="standard_amount",
        normalize_output=True,
        read_only=True,
    )
    currency: ReadOnlyField = ReadOnlyField(source="currency.name")
    country: ReadOnlyField = ReadOnlyField()
    state: ReadOnlyField = ReadOnlyField()
    destination_currency: ReadOnlyField = ReadOnlyField(
        source="destination_currency.name",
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
    order_id: ReadOnlyField = ReadOnlyField()
    order_description: ReadOnlyField = ReadOnlyField()
    reference: ReadOnlyField = ReadOnlyField()
    status: ReadOnlyField = ReadOnlyField()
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
    preliminary_reference: ReadOnlyField = ReadOnlyField(
        source="preliminary_reference_",
    )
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
        ]


class DonationLinkSerializer(BaseSerializer, BaseShopInfoSerializer):
    class Meta:
        model = DonationLink
        fields = [
            *BaseSerializer.Meta.fields,
            *BaseShopInfoSerializer.Meta.fields,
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


class PosLinkSerializer(BaseSerializer, BaseShopInfoSerializer):
    class Meta:
        model = PosLink
        fields = [
            *BaseSerializer.Meta.fields,
            *BaseShopInfoSerializer.Meta.fields,
            "shop",
            "slug",
        ]


class SubscriptionSerializer(BaseShopInfoSerializer):
    amount: DecimalField = DecimalField(
        source="standard_amount",
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )
    currency: CharField = CharField(source="currency.name", read_only=True)
    network_token_standard = ReadOnlyField(source="currency.network.token_standard")
    coin_is_native = BooleanField(source="currency.native", read_only=True)
    coin_name = ReadOnlyField(source="currency.coin.name")
    coin_code = ReadOnlyField(source="currency.coin.code")
    active: BooleanField = BooleanField(read_only=True)

    class Meta:
        model = Subscription
        fields = [
            *BaseSerializer.Meta.fields,
            *BaseShopInfoSerializer.Meta.fields,
            "amount",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "active",
        ]


class SubscriptionCustomerSerializer(BaseSerializer):
    shop_name: CharField = CharField(
        source="subscription.shop.name",
        read_only=True,
    )
    shop_active: BooleanField = BooleanField(
        source="subscription.shop.active",
        read_only=True,
    )
    shop_currencies = BaseShopCurrencySerializer(
        source="subscription.shop.enabled_currencies",
        many=True,
        read_only=True,
    )
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        source="subscription.standard_amount",
        required=True,
        normalize_output=True,
    )
    currency: CharField = CharField(
        source="subscription.currency.name",
        required=True,
    )
    network_token_standard = ReadOnlyField(
        source="subscription.currency.network.token_standard",
    )
    coin_is_native = BooleanField(source="subscription.currency.native", read_only=True)
    coin_name = ReadOnlyField(source="subscription.currency.coin.name")
    coin_code = ReadOnlyField(source="subscription.currency.coin.code")
    subscription_active: BooleanField = BooleanField(
        source="subscription.active",
        read_only=True,
    )
    amount_value: DecimalField = DecimalField(
        source="subscription.standard_amount_value",
        read_only=True,
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        normalize_output=True,
    )

    class Meta:
        model = SubscriptionCustomer
        fields = [
            *BaseSerializer.Meta.fields,
            "shop_name",
            "shop_active",
            "shop_currencies",
            "amount",
            "amount_value",
            "currency",
            "network_token_standard",
            "coin_is_native",
            "coin_name",
            "coin_code",
            "email",
            "subscription_active",
        ]
