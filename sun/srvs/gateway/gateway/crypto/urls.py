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

router.register(r"_shops", ShopViewSet)
router.register(r"_prices", PriceViewSet)
router.register(r"_coins", CoinViewSet)
router.register(r"_orders", OrderViewSet)
router.register(r"_networks", NetworkViewSet)
router.register(r"_transactions", TransactionViewSet)

router.register(r"prices", PublicPriceViewSet)
router.register(r"coins", PublicCoinViewSet)
router.register(r"networks", PublicNetworkViewSet)
router.register(r"orders", PublicOrderViewSet)

router.register(r"self/orders", SelfPublicOrderViewSet)

urlpatterns = [
    path("", include(router.urls)),
]
