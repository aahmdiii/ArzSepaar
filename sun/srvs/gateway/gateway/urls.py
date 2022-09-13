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

from sun.srvs.gateway.gateway.crypto.urls import router as crypto_router

router: BaseRouter
if settings.DEBUG:
    router = routers.DefaultRouter()
else:
    router = routers.SimpleRouter()

router.registry.extend(crypto_router.registry)

urlpatterns: List[URLPattern | URLResolver]
urlpatterns = [
    path("auth/", include("django.contrib.auth.urls")),
    path("auth/", include("sun.srvs.gateway.gateway.account.urls")),
    path("payment/", include("sun.srvs.gateway.gateway.payment.urls")),
    path("api/", include(router.urls)),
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
            schema.schemes = ["http"]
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
