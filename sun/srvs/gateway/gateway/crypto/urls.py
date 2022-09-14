from django.conf import settings
from django.urls import (
    include,
    path,
)
from rest_framework import routers
from rest_framework.routers import BaseRouter

from sun.srvs.gateway.gateway.crypto.views import (
    CoinViewSet,
    NetworkViewSet,
    OrderViewSet,
    PriceViewSet,
    PublicCoinViewSet,
    PublicNetworkViewSet,
    PublicOrderViewSet,
    PublicPriceViewSet,
    SelfPublicOrderViewSet,
    ShopViewSet,
    TransactionViewSet,
)

router: BaseRouter
if settings.DEBUG:
    router = routers.DefaultRouter()
else:
    router = routers.SimpleRouter()

router.register(r"_shops", ShopViewSet, basename="_shops")
router.register(r"_prices", PriceViewSet, basename="_prices")
router.register(r"_coins", CoinViewSet, basename="_coins")
router.register(r"_orders", OrderViewSet, basename="_orders")
router.register(r"_networks", NetworkViewSet, basename="_networks")
router.register(r"_transactions", TransactionViewSet, basename="_transactions")

router.register(r"prices", PublicPriceViewSet)
router.register(r"coins", PublicCoinViewSet)
router.register(r"networks", PublicNetworkViewSet)
router.register(r"orders", PublicOrderViewSet)

router.register(r"self/orders", SelfPublicOrderViewSet, basename="self_orders")

urlpatterns = [
    path("", include(router.urls)),
]
