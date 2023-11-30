from django.conf import (
    settings,
)
from django.contrib import (
    admin,
)
from django.urls import (
    URLPattern,
    URLResolver,
    include,
    path,
)
from rest_framework.routers import (
    BaseRouter,
)
from rest_framework_nested import (
    routers,
)

from backend.srvs.gateway.core.views import (
    BlockViewSet,
    CoinViewSet,
    ConversionViewSet,
    CurrencyViewSet,
    HookViewSet,
    InvoiceViewSet,
    NetworkViewSet,
    PaymentViewSet,
    SubscriptionCustomerViewSet,
    TransactionViewSet,
    UsersViewSet,
    WithdrawalViewSet,
)
from backend.srvs.gateway.health.views import (
    liveness,
)
from backend.srvs.gateway.merchant.urls import (
    merchant_router,
    shop_router,
)
from backend.srvs.gateway.public.urls import (
    donation_router,
    invoice_router,
    pos_link_router,
    public_router,
    subscription_customer_router,
)
from backend.srvs.gateway.settings import (
    GATEWAY_TYPE,
)
from backend.srvs.gateway.support.urls import (
    support_router,
    support_shop_router,
)

private_router: BaseRouter

private_router = routers.DefaultRouter() if settings.DEBUG else routers.SimpleRouter()

private_router.register(
    r"networks",
    NetworkViewSet,
    basename="_networks",
)
private_router.register(
    r"coins",
    CoinViewSet,
    basename="_coins",
)
private_router.register(
    r"invoices",
    InvoiceViewSet,
    basename="_invoices",
)
private_router.register(
    r"currencies",
    CurrencyViewSet,
    basename="_currencies",
)
private_router.register(
    r"payments",
    PaymentViewSet,
    basename="_payments",
)
private_router.register(
    r"conversions",
    ConversionViewSet,
    basename="_conversions",
)
private_router.register(
    r"withdrawals",
    WithdrawalViewSet,
    basename="_withdrawals",
)
private_router.register(
    r"blocks",
    BlockViewSet,
    basename="_blocks",
)
private_router.register(
    r"transactions",
    TransactionViewSet,
    basename="_transactions",
)
private_router.register(
    r"users",
    UsersViewSet,
    basename="_users",
)
private_router.register(
    r"subscription-customers",
    SubscriptionCustomerViewSet,
    basename="_subscription_customers",
)
private_router.register(
    r"hooks",
    HookViewSet,
    basename="_hooks",
)

urlpatterns: list[URLPattern | URLResolver]
urlpatterns = []

if GATEWAY_TYPE == "PRIVATE":
    urlpatterns += [
        path("", include(private_router.urls)),
    ]
if GATEWAY_TYPE == "PUBLIC":
    urlpatterns += [
        path("", include(public_router.urls)),
        path("", include(invoice_router.urls)),
        path("", include(donation_router.urls)),
        path("", include(pos_link_router.urls)),
        path("", include(subscription_customer_router.urls)),
    ]
if GATEWAY_TYPE == "MERCHANT":
    urlpatterns += [
        path("", include(merchant_router.urls)),
        path("", include(shop_router.urls)),
    ]
if GATEWAY_TYPE == "SUPPORT":
    urlpatterns += [
        path("", include(support_router.urls)),
        path("", include(support_shop_router.urls)),
    ]
if GATEWAY_TYPE == "ADMIN":
    urlpatterns += [
        path("", admin.site.urls),
    ]
if GATEWAY_TYPE == "AUTH":
    urlpatterns += [
        path("", include("backend.srvs.gateway.auth.urls")),
        path("", include("allauth.urls")),
        path("", include("allauth_2fa.urls")),
    ]
if GATEWAY_TYPE == "FRONTEND":
    urlpatterns += [
        path("", include("backend.srvs.gateway.frontend.urls")),
    ]
if GATEWAY_TYPE == "HEALTH":
    urlpatterns += [
        path("liveness/", liveness),
        path(
            "ht/",
            include(
                "health_check.urls",
                namespace="health_check",
            ),
        ),
    ]
if GATEWAY_TYPE == "TEST":
    urlpatterns += [
        path("liveness/", liveness),
        path(
            "ht/",
            include(
                "health_check.urls",
                namespace="health_check",
            ),
        ),
        path("_api/", include(private_router.urls)),
        path("support/", include(support_router.urls)),
        path("support/", include(support_shop_router.urls)),
        path("core/", include(public_router.urls)),
        path("core/", include(invoice_router.urls)),
        path("core/", include(donation_router.urls)),
        path("core/", include(pos_link_router.urls)),
        path("core/", include(subscription_customer_router.urls)),
        path("merchant/", include(merchant_router.urls)),
        path("merchant/", include(shop_router.urls)),
        path("admin/", admin.site.urls),
        path("", include("backend.srvs.gateway.frontend.urls")),
        path("", include("backend.srvs.gateway.auth.urls")),
        path("", include("allauth.urls")),
        path("", include("allauth_2fa.urls")),
    ]

if GATEWAY_TYPE == "DOC":
    from drf_spectacular.views import (
        SpectacularAPIView,
        SpectacularRedocView,
    )

    swagger_urls = [
        path("", include(merchant_router.urls)),
        path("", include(shop_router.urls)),
    ]
    urlpatterns += [
        path(
            "schema/",
            SpectacularAPIView.as_view(
                patterns=swagger_urls,
            ),
            name="schema",
        ),
        path(
            "",
            SpectacularRedocView.as_view(
                url_name="schema",
            ),
            name="schema-redoc",
        ),
    ]
elif settings.DEBUG:
    from drf_spectacular.views import (
        SpectacularAPIView,
        SpectacularRedocView,
        SpectacularSwaggerView,
    )

    urlpatterns += [
        path(
            "core-auth/",
            include("rest_framework.urls", namespace="rest_framework"),
        ),
        path("schema/", SpectacularAPIView.as_view(), name="schema"),
        path(
            "swagger/",
            SpectacularSwaggerView.as_view(url_name="schema"),
            name="schema-swagger-ui",
        ),
        path(
            "redoc/",
            SpectacularRedocView.as_view(url_name="schema"),
            name="schema-redoc",
        ),
    ]
