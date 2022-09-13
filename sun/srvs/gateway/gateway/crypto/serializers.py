import requests
from rest_framework.fields import (
    CharField,
    FloatField,
    IntegerField,
    SerializerMethodField,
    UUIDField,
)
from rest_framework.relations import PrimaryKeyRelatedField
from rest_framework.serializers import (
    DateTimeField,
    ModelSerializer,
    Serializer,
)
from rest_framework.validators import UniqueValidator

from sun.srvs.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Price,
    Shop,
    Transaction,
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
        ]


class PriceSerializer(BaseSerializer):
    class Meta:
        model = Price
        fields = [
            *BaseSerializer.Meta.fields,
            "amount",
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


class NetworkSerializer(BaseSerializer):
    class Meta:
        model = Network
        fields = [
            *BaseSerializer.Meta.fields,
            "name",
            "coin",
        ]


class OrderSerializer(BaseSerializer):
    class Meta:
        model = Order
        fields = [
            *BaseSerializer.Meta.fields,
            "price",
            "shop",
            "network",
            "received_amount",
            "method",
            "verifier",
            "verified_at",
            "rejected_at",
            "address",
            "private_key",
        ]


class TransactionSerializer(BaseSerializer):
    class Meta:
        model = Transaction
        fields = [
            *BaseSerializer.Meta.fields,
            "type",
            "sender",
            "receiver",
            "amount",
            "transaction_hash",
            "network",
            "block_date",
        ]


# endregion


# region Public
class PublicPriceSerializer(BaseSerializer):
    class Meta:
        model = Price
        fields = [
            "id",
            "amount",
        ]


class PublicCoinSerializer(BaseSerializer):
    class Meta:
        model = Coin
        fields = [
            "id",
            "name",
        ]


class PublicNetworkSerializer(BaseSerializer):
    coin = PublicCoinSerializer(many=False)

    class Meta:
        model = Network
        fields = [
            "id",
            "name",
            "coin",
        ]


class PublicOrderSerializer(BaseSerializer):
    price: PublicPriceSerializer = PublicPriceSerializer(many=False)
    network: PublicNetworkSerializer = PublicNetworkSerializer(many=False)
    status: SerializerMethodField = SerializerMethodField()
    date: DateTimeField = DateTimeField(source="created_at")

    @staticmethod
    def get_status(order: Order) -> str:
        if order.verified_at is not None:
            return "Verified"
        elif order.rejected_at is not None:
            return "Rejected"
        return "Pending"

    class Meta:
        model = Order
        fields = [
            "date",
            "price",
            "network",
            "received_amount",
            "status",
            "address",
        ]


# noinspection PyAbstractClass
class TotalRevenueSerializer(Serializer):
    total: IntegerField = IntegerField()


# noinspection PyAbstractClass
class MonthlyAverageSerializer(Serializer):
    average: IntegerField = IntegerField()


# noinspection PyAbstractClass
class PublicNetworkPercentageSerializer(Serializer):
    network_name: CharField = CharField()
    coin_name: CharField = CharField()
    percent: FloatField = FloatField()
    network_total: IntegerField = IntegerField()


# noinspection PyAbstractClass
class PublicGenerateOrderSerializer(Serializer):
    id: UUIDField = UUIDField(read_only=True)
    address: CharField = CharField(read_only=True)
    price: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Price.objects.all(),
        write_only=True,
    )
    shop: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Shop.objects.all(),
        write_only=True,
    )
    network: PrimaryKeyRelatedField = PrimaryKeyRelatedField(
        queryset=Network.objects.all(),
        write_only=True,
    )

    def create(self, validated_data: dict) -> Order:
        resp = requests.get(validated_data["network"].api_endpoint)
        data = resp.json()

        order = Order.objects.create(
            price=validated_data["price"],
            shop=validated_data["shop"],
            network=validated_data["network"],
            method=Order.Method.ONLINE,
            private_key=data["private_key"],
            address=data["address"],
        )

        return order


# endregion
