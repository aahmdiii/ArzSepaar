from rest_framework.fields import (
    CharField,
    FloatField,
    IntegerField,
    HiddenField,
    DateTimeField,
    BooleanField,
    SerializerMethodField,
)
from rest_framework.relations import PrimaryKeyRelatedField
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
    CurrentUserDefault
)
from rest_framework.validators import UniqueValidator

from sun.applications.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Shop,
    Transaction,
    Withdrawal,
    Payment,
)
from sun.applications.gateway.gateway.crypto.settings import (
    PRICE_DECIMALS,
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
            "is_shop_active",
            "is_shop_default",
        ]


class NetworkSerializer(BaseSerializer):
    class Meta:
        model = Network
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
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


class OrderSerializer(BaseSerializer):
    reference: CharField = CharField(read_only=True)

    class Meta:
        model = Order
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "fiat_amount",
            "method",
            "verifier",
            "verified_at",
            "rejected_at",
            "status",
            "reference",
        ]


class PaymentSerializer(BaseSerializer):
    class Meta:
        model = Payment
        fields = [
            *BaseSerializer.Meta.fields,
            "order",
            "coin",
            "network",
            "expired_at",
            "address",
            "private_key",
        ]


class TransactionSerializer(BaseSerializer):
    fiat_amount: IntegerField = IntegerField(read_only=True)

    class Meta:
        model = Transaction
        fields = [
            *BaseSerializer.Meta.fields,
            "type",
            "sender",
            "receiver",
            "amount",
            "transaction_hash",
            "coin",
            "block_date",
            "fiat_amount",
        ]


class WithdrawalSerializer(BaseSerializer):
    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "shop",
            "network",
            "coin",
            "fiat_amount",
            "expected_amount",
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
            "is_shop_active",
            "is_shop_default",
        ]


class PublicCoinSerializer(BaseSerializer):
    networks = PublicNetworkSerializer(many=True)

    class Meta:
        model = Coin
        fields = [
            "id",
            "name",
            "code",
            "price",
            "networks",
        ]


class PublicOrderSerializer(BaseSerializer):
    shop_name: CharField = CharField(source="shop.name")
    shop_active: CharField = CharField(source="shop.is_shop_active")
    fiat_amount: SerializerMethodField = SerializerMethodField()
    status: CharField = CharField(source='get_status_display', read_only=True)
    reference: CharField = CharField(read_only=True)
    date: DateTimeField = DateTimeField(source="created_at")

    class Meta:
        model = Order
        fields = [
            "id",
            "shop_name",
            "shop_active",
            "fiat_amount",
            "status",
            "reference",
            "date",
        ]

    @staticmethod
    def get_fiat_amount(obj):
        return f"{obj.fiat_amount / (10 ** PRICE_DECIMALS):f}"


class PublicPaymentSerializer(BaseSerializer):
    network_name: CharField = CharField(source="network.name")
    coin_name: CharField = CharField(source="coin.name")
    coin_code: CharField = CharField(source="coin.code")
    expected_amount: SerializerMethodField = SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            "id",
            "network_name",
            "coin_name",
            "coin_code",
            "expected_amount",
            "address",
            "expired_at",
        ]

    @staticmethod
    def get_expected_amount(obj):
        return f"{obj.expected_amount / (10 ** obj.coin.decimals):f}"


# noinspection PyAbstractClass
class TotalRevenueSerializer(Serializer):
    total: IntegerField = IntegerField()


# noinspection PyAbstractClass
class SelfShopBalanceSerializer(Serializer):
    balance: IntegerField = IntegerField()


# noinspection PyAbstractClass
class SelfShopMonthlyAverageSerializer(Serializer):
    average: IntegerField = IntegerField()


# noinspection PyAbstractClass
class SelfShopNetworkPercentageSerializer(Serializer):
    network_name: CharField = CharField()
    coin_code: CharField = CharField()
    percent: FloatField = FloatField()
    network_total: IntegerField = IntegerField()


class PublicPaymentGenerateSerializer(Serializer):
    network: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Network.objects.all(),
        write_only=True,
    )
    coin: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Coin.objects.all(),
        write_only=True,
    )


class PublicShopOrderSerializer(Serializer):
    amount: IntegerField = IntegerField(
        min_value=1,
        max_value=1000,
        write_only=True,
    )


#     # TODO: move logic to model layer
#     def create(self, validated_data: dict) -> Order:
#         network = validated_data["network"]
#         if not FAKE_WALLET:
#             try:
#                 resp = requests.get(network.api_endpoint)
#                 data = resp.json()
#             except requests.exceptions.ConnectionError:
#                 raise ServiceUnavailable(
#                     detail=f"{network.name} API is unavailable"
#                 )
#         else:
#             data = {
#                 "address": str(uuid4()),
#                 "private_key": str(uuid4()),
#             }
#
#         coin = validated_data["coin"]
#         try:
#             coin.networks.get(id=network.id)
#         except ObjectDoesNotExist:
#             raise ValidationError(
#                 detail=f"{network.name} network is not valid for selected coin"
#             )
#
#         fiat_amount = validated_data["amount"] * 10 ** PRICE_DECIMALS
#
#         # TODO network fee and fluctuate should be added to expected amount
#         expected_amount = (fiat_amount * 10 ** coin.decimals) // coin.price
#
#         order = Order.objects.create(
#             shop=validated_data["shop"],
#             network=network,
#             coin=coin,
#             fiat_amount=fiat_amount,
#             expected_amount=expected_amount,
#             method=Order.Method.ONLINE,
#             private_key=data["private_key"],
#             address=data["address"],
#         )
#
#         return order


# noinspection PyAbstractClass
class PublicTransactionSerializer(Serializer):
    address = CharField(source="receiver")
    amount = SerializerMethodField()
    time = DateTimeField(source="block_date")

    @staticmethod
    def get_amount(obj):
        return f"{obj.fiat_amount / (10 ** PRICE_DECIMALS):f}"

    # endregion


# endregion
# region Self

class SelfShopSerializer(ShopSerializer):
    owner = HiddenField(default=CurrentUserDefault())


# noinspection PyAbstractClass
class SelfShopCreateWithPasswordSerializer(Serializer):
    name: CharField = CharField(required=True)
    password = CharField(required=True)


# noinspection PyAbstractClass
class SelfShopUpdateWithPasswordSerializer(Serializer):
    name: CharField = CharField(required=True)
    is_shop_active: BooleanField = BooleanField()
    password: CharField = CharField(required=True)


# noinspection PyAbstractClass
class SelfWithdrawalSerializer(ModelSerializer):
    date: DateTimeField = DateTimeField(source="created_at", read_only=True)
    reference: CharField = CharField(
        source="external_reference",
        read_only=True
    )
    expected_amount: IntegerField = IntegerField(read_only=True)
    status: IntegerField = IntegerField(read_only=True)
    transaction_hash: CharField = CharField(read_only=True)
    delivered_at: DateTimeField = DateTimeField(read_only=True)

    class Meta:
        model = Withdrawal
        fields = [
            *BaseSerializer.Meta.fields,
            "reference",
            "fiat_amount",
            "status",
            "date",
            "network",
            "coin",
            "shop",
            "address",
            "expected_amount",
            "transaction_hash",
            "delivered_at",
            "note",
        ]

# endregion
