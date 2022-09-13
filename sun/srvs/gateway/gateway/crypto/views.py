from django.db.models import (
    F,
    FloatField,
    QuerySet,
    Sum,
)
from django.db.models.functions import (
    Cast,
    TruncMonth,
)
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.status import HTTP_201_CREATED
from rest_framework.viewsets import (
    ModelViewSet,
    ReadOnlyModelViewSet,
)

from sun.srvs.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Price,
    Shop,
    Transaction,
)
from sun.srvs.gateway.gateway.crypto.serializers import (
    CoinSerializer,
    MonthlyAverageSerializer,
    NetworkSerializer,
    OrderSerializer,
    PriceSerializer,
    PublicCoinSerializer,
    PublicGenerateOrderSerializer,
    PublicNetworkPercentageSerializer,
    PublicNetworkSerializer,
    PublicOrderSerializer,
    PublicPriceSerializer,
    ShopSerializer,
    TotalRevenueSerializer,
    TransactionSerializer,
)


# region Core
class ShopViewSet(ModelViewSet):
    queryset = Shop.objects.all()
    serializer_class = ShopSerializer


class PriceViewSet(ModelViewSet):
    queryset = Price.objects.all()
    serializer_class = PriceSerializer


class CoinViewSet(ModelViewSet):
    queryset = Coin.objects.all()
    serializer_class = CoinSerializer


class OrderViewSet(ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["address", "network", "network__name"]


class NetworkViewSet(ModelViewSet):
    queryset = Network.objects.all()
    serializer_class = NetworkSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["name"]


class TransactionViewSet(ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer


# endregion


# region public
class PublicPriceViewSet(ReadOnlyModelViewSet):
    queryset = Price.objects.all()
    serializer_class = PublicPriceSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at", "price"]


class PublicCoinViewSet(ReadOnlyModelViewSet):
    queryset = Coin.objects.all()
    serializer_class = PublicCoinSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["created_at"]


class PublicNetworkViewSet(ReadOnlyModelViewSet):
    queryset = Network.objects.all()
    serializer_class = PublicNetworkSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = ["coin"]


class PublicOrderViewSet(ReadOnlyModelViewSet):
    queryset = Order.objects.all()
    serializer_class = PublicOrderSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["address"]

    @action(
        methods=["post"],
        detail=False,
        serializer_class=PublicGenerateOrderSerializer,
        url_path="generate",
    )
    def generate(self, request: Request) -> Response:
        serializer = PublicGenerateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data, status=HTTP_201_CREATED)


# endregion


# region Selves
class SelfPublicOrderViewSet(ReadOnlyModelViewSet):
    queryset = Order.objects.all()
    serializer_class = PublicOrderSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = ["network__coin"]

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return self.queryset.filter(shop__owner=user.pk)

    @action(
        detail=False,
        serializer_class=PublicNetworkPercentageSerializer,
        url_path="network-percentage",
    )
    def network_percentage(self, request: Request) -> Response:
        countable_orders = (
            self.get_queryset()
            .prefetch_related("network")
            .filter(verified_at__isnull=False)
        )
        orders_total_worth = countable_orders.aggregate(Sum("price__amount"))[
            "price__amount__sum"
        ]

        orders_grouped_by = countable_orders.values("network").annotate(
            network_total=Sum("price__amount"),
            network_name=F("network__name"),
            coin_name=F("network__coin__name"),
        )

        orders_grouped_by_extended = orders_grouped_by.annotate(
            network_total_float=Cast(
                "network_total", output_field=FloatField()
            )
        )

        results: list = []
        if orders_total_worth:
            results = orders_grouped_by_extended.annotate(
                percent=(F("network_total_float") / orders_total_worth) * 100
            )

        serializer = PublicNetworkPercentageSerializer(results, many=True)

        return Response(serializer.data)

    @action(
        detail=False,
        serializer_class=TotalRevenueSerializer,
        url_path="total",
    )
    def total(self, request: Request) -> Response:
        countable_orders = self.get_queryset().filter(
            verified_at__isnull=False
        )
        orders_total_worth = countable_orders.aggregate(Sum("price__amount"))[
            "price__amount__sum"
        ]

        orders_total_worth_int: int
        if orders_total_worth is None:
            orders_total_worth_int = 0
        else:
            orders_total_worth_int = orders_total_worth

        result = {"total": int(orders_total_worth_int)}

        serializer = TotalRevenueSerializer(result, many=False)

        return Response(serializer.data)

    @action(
        detail=False,
        serializer_class=MonthlyAverageSerializer,
        url_path="monthly-average",
    )
    def monthly_average(self, request: Request) -> Response:

        # convert datetime to only months as formatted_date
        # group by formatted_date and sum values

        countable_orders_per_month = (
            self.get_queryset()
            .filter(verified_at__isnull=False)
            .annotate(formatted_month=TruncMonth("created_at"))
            .values("formatted_month")
            .annotate(per_month=Sum("price__amount"))
        )

        # average all groups total
        total_countable_orders = [
            v["per_month"] for v in countable_orders_per_month.values()
        ]

        orders_average_worth: float = 0
        if len(total_countable_orders):
            orders_average_worth = sum(total_countable_orders) / len(
                total_countable_orders
            )

        result = {"average": int(orders_average_worth)}

        serializer = MonthlyAverageSerializer(result, many=False)

        return Response(serializer.data)


# endregion
