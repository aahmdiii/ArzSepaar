from rest_framework.fields import (
    BooleanField,
    CharField,
    DateTimeField,
    DecimalField,
    FloatField,
    ReadOnlyField,
    UUIDField,
)
from rest_framework.serializers import (
    ModelSerializer,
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
    Payment,
    PosLink,
    ShopCurrency,
    Subscription,
    SubscriptionCustomer,
)
from backend.srvs.gateway.core.serializers import (
    BaseInvoiceSerializer,
    BaseSerializer,
)
from backend.srvs.gateway.core.settings import (
    CRYPTO_MAX_DIGITS,
    ROUND_DECIMAL,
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
    network_token_standard = ReadOnlyField(source="subscription.currency.network.token_standard")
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
