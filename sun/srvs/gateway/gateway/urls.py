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
from django.views.generic import TemplateView
from rest_framework import routers
from rest_framework.request import Request
from rest_framework.routers import BaseRouter

from sun.srvs.gateway.gateway.crypto.views import (
    ShopViewSet,
    PriceViewSet,
    CoinViewSet,
    OrderViewSet,
    NetworkViewSet,
    TransactionViewSet,
    PublicPriceViewSet,
    PublicCoinViewSet,
    PublicNetworkViewSet,
    PublicOrderViewSet,
    SelfPublicOrderViewSet,
)

_api_router: BaseRouter
api_router: BaseRouter
self_router: BaseRouter
if settings.DEBUG:
    _api_router = routers.DefaultRouter()
    api_router = routers.DefaultRouter()
    self_router = routers.DefaultRouter()
else:
    _api_router = routers.SimpleRouter()
    api_router = routers.SimpleRouter()
    self_router = routers.SimpleRouter()

_api_router.register(r"shops", ShopViewSet, basename="_shops")
_api_router.register(r"prices", PriceViewSet, basename="_prices")
_api_router.register(r"coins", CoinViewSet, basename="_coins")
_api_router.register(r"orders", OrderViewSet, basename="_orders")
_api_router.register(r"networks", NetworkViewSet, basename="_networks")
_api_router.register(r"transactions", TransactionViewSet, basename="_transactions")

api_router.register(r"prices", PublicPriceViewSet)
api_router.register(r"coins", PublicCoinViewSet)
api_router.register(r"networks", PublicNetworkViewSet)
api_router.register(r"orders", PublicOrderViewSet)

self_router.register(r"orders", SelfPublicOrderViewSet, basename="self_shops")

urlpatterns: List[URLPattern | URLResolver]
urlpatterns = [
    path("auth/", include("django.contrib.auth.urls")),
    path("auth/", include("sun.srvs.gateway.gateway.account.urls")),
    path("payment/", include("sun.srvs.gateway.gateway.payment.urls")),
    path("_api/", include(_api_router.urls)),
    path("api/", include(api_router.urls)),
    path("self/", include(self_router.urls)),
]

if settings.DEBUG:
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
        path(
            "",
            TemplateView.as_view(template_name="urls.html"),
            name="home",
        ),
    ]
