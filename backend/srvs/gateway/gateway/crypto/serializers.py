from rest_framework.fields import (
    CharField,
    FloatField,
    IntegerField,
    HiddenField,
    DateTimeField,
    BooleanField,
    SerializerMethodField,
    UUIDField,
    URLField,
    RegexField,
    DecimalField,
)
from rest_framework.relations import PrimaryKeyRelatedField
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
    CurrentUserDefault
)
from rest_framework.validators import UniqueValidator

from backend.srvs.gateway.gateway.crypto.models import (
    Currency,
    Network,
    Invoice,
    Shop,
    Deposit,
    Withdrawal,
    Payment,
    Fee,
    Transfer,
    Loan,
    Repay,
    Exchange,
)
from backend.srvs.gateway.gateway.crypto.settings import (
    PRICE_DECIMALS,
    PERCENTAGE_DECIMAL_PLACES,
    PERCENTAGE_MAX_DIGITS,
    ROUND_DECIMAL,
    CRYPTO_MAX_DIGITS,
)
from backend.srvs.gateway.gateway.crypto.utils import (
    ModelWithPasswordSerializer,
)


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
    status: CharField = CharField(source='get_status_display', read_only=True)
    amount: SerializerMethodField = SerializerMethodField(read_only=True)
    description: CharField = CharField(read_only=True)
    price_currency_code: CharField = SerializerMethodField()

    @staticmethod
    def get_price_currency_code(obj: Invoice):
        return obj.price_currency.code

    @staticmethod
    def get_amount(obj: Invoice):
        standard_amount = obj.standard_amount()
        return f"{standard_amount:.{ROUND_DECIMAL}f}"


class EmptySerializer(Serializer):
    pass


# region Core
class ShopSerializer(BaseSerializer):
    name: CharField = CharField(
        validators=[
            UniqueValidator(
                queryset=Shop.objects.all(),
                lookup="iexact",
            ),
        ]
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
        ]


class NetworkSerializer(BaseSerializer):
    class Meta:
        model = Network
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
        ]


class CurrencySerializer(BaseSerializer):
    class Meta:
        model = Currency
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "code",
            "price",
            "fluctuate",
            "decimals",
            "disable",
        ]


class FeeSerializer(ModelSerializer):
    class Meta:
        model = Fee
        fields = [
            "currency",
            "network",
            "fee",
        ]


class ExchangeSerializer(ModelSerializer):
    class Meta:
        model = Exchange
        fields = [
            "currency",
            "network",
            "shop",
            "percentage",
        ]


class InvoiceSerializer(BaseSerializer):
    class Meta:
        model = Invoice
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "amount",
            "method",
            "status",
            "description",
            "price_currency"
        ]


class PaymentSerializer(BaseSerializer):
    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "invoice",
            "network",
            "currency",
            "expected_crypto",
            "received_crypto",
            "address",
            "private_key",
            "deposited_at",
            "completed_at",
            "expired_at",
            "due_date",
            "reference",
        ]


class TransactionSerializer(BaseSerializer):
    payment: UUIDField = UUIDField(source="payment.id", read_only=True)

    class Meta:
        fields = [
            *BaseSerializer.Meta.fields,
            "payment",
            "transaction_hash",
            "sender",
            "receiver",
            "amount",
            "currency",
            "block_date",
        ]


class DepositSerializer(TransactionSerializer):
    fiat_amount: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = Deposit
        fields = [
            *TransactionSerializer.Meta.fields,
            "fiat_amount",
        ]


class TransferSerializer(TransactionSerializer):
    class Meta:
        model = Transfer
        fields = TransactionSerializer.Meta.fields


class LoanSerializer(TransactionSerializer):
    class Meta:
        model = Loan
        fields = TransactionSerializer.Meta.fields


class RepaySerializer(TransactionSerializer):
    class Meta:
        model = Repay
        fields = TransactionSerializer.Meta.fields


class WithdrawalSerializer(BaseSerializer):
    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "network",
            "currency",
            "fiat_amount",
            "crypto_amount",
            "address",
            "delivered_at",
            "failed_at",
            "failed_reason",
            "status",
            "external_reference",
            "transaction_hash",
            "note",
        ]


class ValidateWithdrawalSerializer(BaseSerializer):
    external_reference: CharField = CharField(required=True)
    transaction_hash: CharField = CharField(required=True)
    delivered_at: DateTimeField = DateTimeField(required=True)

    class Meta:
        model = Withdrawal
        fields = [
            "id",
            "external_reference",
            "transaction_hash",
            "delivered_at",
        ]


# endregion
# region Public


class PublicNetworkSerializer(BaseSerializer):
    class Meta:
        model = Network
        fields = [
            "id",
            "name",
        ]


class PublicShopSerializer(BaseSerializer):
    class Meta:
        model = Shop
        fields = [
            "id",
            "name",
            "active",
            "default",
        ]


class PublicCurrencySerializer(BaseSerializer):
    networks = PublicNetworkSerializer(many=True)
    price: SerializerMethodField = SerializerMethodField()

    @staticmethod
    def get_price(obj):
        return obj.price

    class Meta:
        model = Currency
        fields = [
            "id",
            "name",
            "code",
            "price",
            "networks",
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


class PublicInvoiceGeneratePaymentSerializer(Serializer):
    network: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Network.objects.all(),
        write_only=True,
    )
    currency: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Currency.objects.all(),
        write_only=True,
    )


class PublicPaymentSerializer(BaseSerializer):
    network_name: CharField = CharField(source="network.name")
    currency_name: CharField = CharField(source="currency.name")
    currency_code: CharField = CharField(source="currency.code")
    expected_crypto: SerializerMethodField = SerializerMethodField()
    fee_crypto: SerializerMethodField = SerializerMethodField()
    invoice_crypto: SerializerMethodField = SerializerMethodField()
    invoice_price_currency_code: CharField = CharField(source="invoice.price_currency.code")

    class Meta:
        model = Payment
        fields = [
            "id",
            "network_name",
            "currency_name",
            "currency_code",
            "expected_crypto",
            "address",
            "due_date",
            "fee_crypto",
            "invoice_crypto",
            "invoice_price_currency_code",
            "reference",
        ]

    @staticmethod
    def get_expected_crypto(obj: Payment):
        expected_crypto = obj.standardize_crypto(obj.expected_crypto)
        return f"{expected_crypto:.18f}"

    @staticmethod
    def get_fee_crypto(obj: Payment):
        fee_crypto = obj.standardize_crypto(obj.fee_crypto)
        return f"{fee_crypto:.18f}"

    @staticmethod
    def get_invoice_crypto(obj: Payment):
        invoice_crypto = obj.standardize_crypto(obj.invoice_crypto)
        return f"{invoice_crypto:.18f}"


class PublicFeeSerializer(BaseSerializer):
    network_name: CharField = CharField(source="network.name", read_only=True)
    currency_name: CharField = CharField(source="currency.name", read_only=True)
    currency_code: CharField = CharField(source="currency.code", read_only=True)

    class Meta:
        model = Fee
        fields = [
            "currency",
            "currency_name",
            "currency_code",
            "network",
            "network_name",
            "fee",

        ]


class PublicTransactionSerializer(Serializer):
    address = CharField(source="receiver")
    amount = SerializerMethodField()
    time = DateTimeField(source="block_date")

    @staticmethod
    def get_amount(obj):
        return f"{obj.amount / (10 ** PRICE_DECIMALS):.18f}"

    # endregion


# endregion
# region Self

class SelfShopSerializer(ShopSerializer):
    owner = HiddenField(default=CurrentUserDefault())


class SelfShopWithPasswordSerializer(ModelWithPasswordSerializer):
    name: RegexField = RegexField("^[a-zA-Z1-9 ]{2,32}$", required=False)
    active: BooleanField = BooleanField(required=False)
    webhook_url: URLField = URLField(max_length=500, required=False)
    underpaid_threshold: DecimalField = DecimalField(
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        max_digits=PERCENTAGE_MAX_DIGITS,
        min_value=0,
        max_value=0.1,
        required=False,
    )
    overpaid_threshold: DecimalField = DecimalField(
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        max_digits=PERCENTAGE_MAX_DIGITS,
        min_value=0,
        max_value=0.1,
        required=False,
    )
    fixed_rate: BooleanField = BooleanField(required=False)
    fee_paid_by_user: BooleanField = BooleanField(required=False)

    class Meta:
        model = Shop
        fields = [
            "name",
            "active",
            "webhook_url",
            "underpaid_threshold",
            "overpaid_threshold",
            "fixed_rate",
            "fee_paid_by_user",
            "password",
        ]


class SelfShopBalanceSerializer(Serializer):
    balance: DecimalField = DecimalField(max_digits=20, decimal_places=2)


class SelfShopMonthlyAverageSerializer(Serializer):
    average: IntegerField = IntegerField()


class SelfShopNetworkPercentageSerializer(Serializer):
    network_name: CharField = CharField()
    currency_code: CharField = CharField()
    percent: FloatField = FloatField()
    network_total: IntegerField = IntegerField()


class SelfShopGenerateInvoiceSerializer(Serializer):
    amount: FloatField = FloatField(
        min_value=1,
        max_value=1000,
        write_only=True,
    )
    description: CharField = CharField(
        write_only=True,
        max_length=100,
        required=False,
    )
    price_currency: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Currency.objects.all(),
        write_only=True,
    )


class SelfInvoiceSerializer(BaseInvoiceSerializer):
    network_name: CharField = SerializerMethodField()
    currency_name: CharField = SerializerMethodField()
    currency_code: CharField = SerializerMethodField()
    expected_crypto: SerializerMethodField = SerializerMethodField()
    received_crypto: SerializerMethodField = SerializerMethodField()
    created_at: DateTimeField = DateTimeField(read_only=True)
    modified_at: DateTimeField = DateTimeField(read_only=True)
    description: CharField = CharField(read_only=True)
    fixed_rate: SerializerMethodField = SerializerMethodField()
    fee_paid_by_user: SerializerMethodField = SerializerMethodField()
    full_name: SerializerMethodField = SerializerMethodField()
    payment_address: SerializerMethodField = SerializerMethodField()
    deposit_hash: SerializerMethodField = SerializerMethodField()
    deposit_block_date: SerializerMethodField = SerializerMethodField()
    rate: DecimalField[int] = DecimalField(
        source='standard_rate',
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    reference: SerializerMethodField = SerializerMethodField()

    @staticmethod
    def get_deposit_block_date(obj: Invoice):
        if not hasattr(obj, 'payment') or not obj.payment.deposits.exists():
            return None
        return obj.payment.deposits.first().block_date

    @staticmethod
    def get_deposit_hash(obj: Invoice):
        if not hasattr(obj, 'payment') or not obj.payment.deposits.exists():
            return None
        return obj.payment.deposits.first().transaction_hash

    @staticmethod
    def get_payment_address(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.address

    @staticmethod
    def get_fixed_rate(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.fixed_rate

    @staticmethod
    def get_full_name(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        name = obj.payment.currency.code
        if obj.payment.network.token_standard:
            name += obj.payment.network.token_standard
        return str(name).upper()

    @staticmethod
    def get_fee_paid_by_user(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.fee_paid_by_user

    @staticmethod
    def get_network_name(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.network.name

    @staticmethod
    def get_reference(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.reference

    @staticmethod
    def get_currency_name(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.currency.name

    @staticmethod
    def get_currency_code(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None
        return obj.payment.currency.code

    @staticmethod
    def get_expected_crypto(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None

        expected_crypto = obj.payment.standardize_crypto(obj.payment.expected_crypto)
        return f"{expected_crypto:.{ROUND_DECIMAL}f}"

    @staticmethod
    def get_received_crypto(obj: Invoice):
        if not hasattr(obj, 'payment'):
            return None

        received_crypto = obj.payment.standardize_crypto(obj.payment.received_crypto)
        return f"{received_crypto:.{ROUND_DECIMAL}f}"


class SelfExchangeSerializer(ModelSerializer):
    network_name: CharField = CharField(source="network.name", read_only=True)
    currency_name: CharField = CharField(source="currency.name", read_only=True)
    currency_code: CharField = CharField(source="currency.code", read_only=True)
    shop_name: CharField = CharField(source="shop.name", read_only=True)
    percentage: IntegerField = IntegerField(min_value=0, max_value=100)

    class Meta:
        model = Exchange
        fields = [
            "currency",
            "network",
            "shop",
            "percentage",
            "network_name",
            "currency_name",
            "currency_code",
            "shop_name",
        ]


class SelfDepositSerializer(ModelSerializer):
    fiat_amount: SerializerMethodField = SerializerMethodField()

    @staticmethod
    def get_fiat_amount(obj):
        return f"{obj.fiat_amount / (10 ** PRICE_DECIMALS):.18f}"

    class Meta:
        model = Deposit
        fields = [
            "id",
            "created_at",
            "transaction_hash",
            "sender",
            "fiat_amount",
        ]


class SelfWithdrawalSerializer(ModelSerializer):
    date: DateTimeField = DateTimeField(source="created_at", read_only=True)
    reference: CharField = CharField(
        source="external_reference",
        read_only=True
    )
    crypto_amount: IntegerField = IntegerField(read_only=True)
    status: IntegerField = IntegerField(read_only=True)
    transaction_hash: CharField = CharField(read_only=True)
    delivered_at: DateTimeField = DateTimeField(read_only=True)
    address: RegexField = RegexField("^[a-zA-Z1-9]{20,100}$")

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "fiat_amount",
            "status",
            "date",
            "network",
            "currency",
            "shop",
            "address",
            "crypto_amount",
            "transaction_hash",
            "delivered_at",
            "note",
        ]

# endregion
