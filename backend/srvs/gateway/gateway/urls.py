from typing import (
    List,
    Optional,
)

from django.conf import settings
from django.contrib import admin
from django.urls import (
    URLPattern,
    URLResolver,
    include,
    path,
)
from rest_framework import routers
from rest_framework.request import Request
from rest_framework.routers import BaseRouter

from backend.srvs.gateway.gateway.account.views import (
    SessionViewSet,
    SelfSessionViewSet,
    SelfUserViewSet,
)
from backend.srvs.gateway.gateway.crypto.views import (
    ShopViewSet,
    CoinViewSet,
    InvoiceViewSet,
    NetworkViewSet,
    DepositViewSet,
    WithdrawalViewSet,
    PublicCoinViewSet,
    PublicInvoiceViewSet,
    SelfShopViewSet,
    SelfWithdrawalViewSet,
    PublicPaymentViewSet,
    PaymentViewSet,
    SelfDepositViewSet,
    PublicCurrencyViewSet,
    SelfInvoiceViewSet,
    SelfTempInvoiceViewSet,
    TransferViewSet,
    CurrencyViewSet,
    LoanViewSet,
    RepayViewSet,
    SelfExchangeViewSet,
    ExchangeViewSet,
    ProviderInvoiceViewSet,
)
from backend.srvs.gateway.gateway.health.views import liveness
from backend.srvs.gateway.gateway.settings import GATEWAY_TYPE

_api_router: BaseRouter
api_router: BaseRouter
self_router: BaseRouter
provider_router: BaseRouter
if settings.DEBUG:
    _api_router = routers.DefaultRouter()
    api_router = routers.DefaultRouter()
    self_router = routers.DefaultRouter()
    provider_router = routers.DefaultRouter()
else:
    _api_router = routers.SimpleRouter()
    api_router = routers.SimpleRouter()
    self_router = routers.SimpleRouter()
    provider_router = routers.SimpleRouter()

_api_router.register(r"shops", ShopViewSet, basename="_shops")
_api_router.register(r"coins", CoinViewSet, basename="_currencies")
_api_router.register(r"invoices", InvoiceViewSet, basename="_invoices")
_api_router.register(r"currencies", CurrencyViewSet, basename="_fees")
_api_router.register(r"payments", PaymentViewSet, basename="_payments")
_api_router.register(r"networks", NetworkViewSet, basename="_networks")
_api_router.register(r"deposits", DepositViewSet, basename="_deposits")
_api_router.register(r"transfers", TransferViewSet, basename="_transfers")
_api_router.register(r"loans", LoanViewSet, basename="_loans")
_api_router.register(r"repays", RepayViewSet, basename="_repays")
_api_router.register(r"sessions", SessionViewSet, basename="_sessions")
_api_router.register(r"withdrawals", WithdrawalViewSet, basename="_withdrawals")
_api_router.register(r"exchanges", ExchangeViewSet, basename="_exchanges")

api_router.register(r"coins", PublicCoinViewSet)
api_router.register(r"currencies", PublicCurrencyViewSet)
api_router.register(r"invoices", PublicInvoiceViewSet)
api_router.register(r"payments", PublicPaymentViewSet)

self_router.register(r"profile", SelfUserViewSet, basename="self_profile")
self_router.register(r"sessions", SelfSessionViewSet, basename="self_sessions")
self_router.register(r"shops", SelfShopViewSet, basename="self_shops")
self_router.register(r"invoices", SelfInvoiceViewSet, basename="self_invoices")
self_router.register(
    r"temp_invoices", SelfTempInvoiceViewSet, basename="self_temp_invoices"
)
self_router.register(r"deposits", SelfDepositViewSet, basename="self_deposits")
self_router.register(r"withdrawals", SelfWithdrawalViewSet, basename="self_withdrawals")
self_router.register(r"exchanges", SelfExchangeViewSet, basename="self_exchanges")

provider_router.register(
    "invoices", ProviderInvoiceViewSet, basename="provider_invoices"
)

urlpatterns: List[URLPattern | URLResolver]
urlpatterns = [
    path("liveness/", liveness),
]

if GATEWAY_TYPE in ["PRIVATE", "ALL"]:
    urlpatterns += [path("_api/", include(_api_router.urls))]
if GATEWAY_TYPE in ["PUBLIC", "ALL"]:
    urlpatterns += [
        path("", include("backend.srvs.gateway.gateway.frontend.urls")),
        path("", include("django.contrib.auth.urls")),
        path("api/", include(api_router.urls)),
        path("self/", include(self_router.urls)),
    ]
if GATEWAY_TYPE in ["PROVIDER", "ALL"]:
    urlpatterns += [
        path("", include("backend.srvs.gateway.gateway.frontend.urls")),
        path("", include("django.contrib.auth.urls")),
        path("provider/", include(provider_router.urls)),
    ]
if GATEWAY_TYPE in ["ADMIN", "ALL"]:
    from drf_yasg import openapi
    from drf_yasg.generators import OpenAPISchemaGenerator
    from drf_yasg.openapi import Swagger
    from drf_yasg.views import get_schema_view

    class HttpAndHttpsSchemaGenerator(OpenAPISchemaGenerator):
        def get_schema(
            self,
            request: Optional[Request] = None,
            public: bool = False,
        ) -> Swagger:
            schema = super().get_schema(request, public)
            schema.schemes = ["http", "https"]
            return schema

    schema_view = get_schema_view(
        openapi.Info(
            title="Ronin API",
            default_version="0.1.0",
            description="Crypto payment gateway",
        ),
        public=True,
        generator_class=HttpAndHttpsSchemaGenerator,
    )

    urlpatterns += [
        path(
            "admin/",
            admin.site.urls,
        ),
        path(
            "api-auth/",
            include("rest_framework.urls", namespace="rest_framework"),
        ),
        path(
            "swagger/",
            schema_view.with_ui("swagger", cache_timeout=0),
            name="schema-swagger-ui",
        ),
        path(
            "redoc/",
            schema_view.with_ui("redoc", cache_timeout=0),
            name="schema-redoc",
        ),
        path(
            "swagger.json",
            schema_view.without_ui(cache_timeout=0),
            name="schema-json",
        ),
    ]
