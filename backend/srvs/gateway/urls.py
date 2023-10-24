from django.conf import settings
from django.contrib import admin
from django.urls import (
    URLPattern,
    URLResolver,
    include,
    path,
)
from rest_framework import routers
from rest_framework.routers import BaseRouter

from backend.srvs.gateway.api.views import (
    BlockViewSet,
    CoinViewSet,
    ConversionViewSet,
    CurrencyViewSet,
    HookViewSet,
    InvoiceViewSet,
    NetworkViewSet,
    PaymentViewSet,
    SupportConversionViewSet,
    SupportCurrencyViewSet,
    SupportInvoiceViewSet,
    SupportNetworkViewSet,
    SupportPaymentViewSet,
    SupportReferralLinkViewSet,
    SupportShopCurrencyViewSet,
    SupportShopIPViewSet,
    SupportShopViewSet,
    SupportShopWalletViewSet,
    SupportUserViewSet,
    SupportWithdrawalViewSet,
    PublicDataViewSet,
    PublicDonationLinkViewSet,
    PublicInvoiceViewSet,
    PublicPaymentViewSet,
    PublicPosLinkViewSet,
    PublicSubscriptionCustomerViewSet,
    SelfAffiliateReferralViewSet,
    SelfAffiliateWithdrawalsViewSet,
    SelfConversionsViewSet,
    SelfDailyAffiliateDepositViewSet,
    SelfDailyCurrenciesDepositViewSet,
    SelfDailyDepositViewSet,
    SelfDonationLinkViewSet,
    SelfInvoicesViewSet,
    SelfMonthlyDepositViewSet,
    SelfPaymentsViewSet,
    SelfPosLinkViewSet,
    SelfReferralLinkViewSet,
    SelfSessionViewSet,
    SelfShopCurrencyViewSet,
    SelfShopIPViewSet,
    SelfShopViewSet,
    SelfShopWalletViewSet,
    SelfSubscriptionViewSet,
    SelfUserViewSet,
    SelfWithdrawalsViewSet,
    SubscriptionCustomerViewSet,
    TransactionViewSet,
    UsersViewSet,
    WithdrawalViewSet,
)
from backend.srvs.gateway.health.views import liveness
from backend.srvs.gateway.settings import DEBUG, GATEWAY_TYPE

private_router: BaseRouter
public_router: BaseRouter
self_router: BaseRouter
support_router: BaseRouter

if settings.DEBUG:
    private_router = routers.DefaultRouter()
    public_router = routers.DefaultRouter()
    self_router = routers.DefaultRouter()
    support_router = routers.DefaultRouter()
else:
    private_router = routers.SimpleRouter()
    public_router = routers.SimpleRouter()
    self_router = routers.SimpleRouter()
    support_router = routers.SimpleRouter()

private_router.register(r"networks", NetworkViewSet, basename="_networks")
private_router.register(r"coins", CoinViewSet, basename="_coins")
private_router.register(r"invoices", InvoiceViewSet, basename="_invoices")
private_router.register(r"currencies", CurrencyViewSet, basename="_currencies")
private_router.register(r"payments", PaymentViewSet, basename="_payments")
private_router.register(r"conversions", ConversionViewSet, basename="_conversions")
private_router.register(r"withdrawals", WithdrawalViewSet, basename="_withdrawals")
private_router.register(r"blocks", BlockViewSet, basename="_blocks")
private_router.register(r"transactions", TransactionViewSet, basename="_transactions")
private_router.register(r"users", UsersViewSet, basename="_users")
private_router.register(r"subscription-customers", SubscriptionCustomerViewSet, basename="_subscription_customers")
private_router.register(r"hooks", HookViewSet, basename="_hooks")

public_router.register(r"invoices", PublicInvoiceViewSet, basename="invoices")
public_router.register(r"payments", PublicPaymentViewSet, basename="payments")
public_router.register(r"donation-links", PublicDonationLinkViewSet, basename="donation_links")
public_router.register(r"subscription-customers", PublicSubscriptionCustomerViewSet, basename="subscription_customers")
public_router.register(r"pos-links", PublicPosLinkViewSet, basename="pos_links")
if DEBUG:
    public_router.register(r"data", PublicDataViewSet, basename="data")

self_router.register(r"profile", SelfUserViewSet, basename="self_profile")
self_router.register(r"sessions", SelfSessionViewSet, basename="self_sessions")
self_router.register(r"shops", SelfShopViewSet, basename="self_shops")
self_router.register(r"donation-links", SelfDonationLinkViewSet, basename="self_donation_links")
self_router.register(r"subscriptions", SelfSubscriptionViewSet, basename="self_subscriptions")
self_router.register(r"pos-links", SelfPosLinkViewSet, basename="self_pos_links")
self_router.register(
    r"daily-currencies-deposits",
    SelfDailyCurrenciesDepositViewSet,
    basename="self_daily_currencies_deposits",
)
self_router.register(r"daily-deposits", SelfDailyDepositViewSet, basename="self_daily_deposits")
self_router.register(r"monthly-deposits", SelfMonthlyDepositViewSet, basename="self_monthly_deposits")
self_router.register(
    r"daily-affiliate-deposits",
    SelfDailyAffiliateDepositViewSet,
    basename="self_daily_affiliate_deposits",
)
self_router.register(r"affiliate-referrals", SelfAffiliateReferralViewSet, basename="self_affiliate-referrals")
self_router.register(r"payments", SelfPaymentsViewSet, basename="self_payments")
self_router.register(r"invoices", SelfInvoicesViewSet, basename="self_invoices")
self_router.register(r"conversions", SelfConversionsViewSet, basename="self_conversions")
self_router.register(r"withdrawals", SelfWithdrawalsViewSet, basename="self_withdrawals")
self_router.register(r"affiliate-withdrawals", SelfAffiliateWithdrawalsViewSet, basename="self_affiliate_withdrawals")
self_router.register(r"referral-links", SelfReferralLinkViewSet, basename="self_referral_links")
self_router.register(r"shops-currencies", SelfShopCurrencyViewSet, basename="self_shops_currencies")
self_router.register(r"shops-wallets", SelfShopWalletViewSet, basename="self_shops_wallets")
self_router.register(r"shops-ips", SelfShopIPViewSet, basename="self_shops_ips")

support_router.register("users", SupportUserViewSet, basename="support_users")
support_router.register("ips", SupportShopIPViewSet, basename="support_ips")
support_router.register("wallets", SupportShopWalletViewSet, basename="support_wallets")
support_router.register("shops", SupportShopViewSet, basename="support_shops")
support_router.register("referral-links", SupportReferralLinkViewSet, basename="support_referral_links")
support_router.register("currencies", SupportCurrencyViewSet, basename="support_currencies")
support_router.register("shop-currencies", SupportShopCurrencyViewSet, basename="support_shops_currencies")
support_router.register("invoices", SupportInvoiceViewSet, basename="support_invoices")
support_router.register("payments", SupportPaymentViewSet, basename="support_payments")
support_router.register("withdrawals", SupportWithdrawalViewSet, basename="support_withdrawal")
support_router.register("conversions", SupportConversionViewSet, basename="support_conversion")
support_router.register("networks", SupportNetworkViewSet, basename="support_networks")

urlpatterns: list[URLPattern | URLResolver]
urlpatterns = []

if GATEWAY_TYPE == "PRIVATE":
    urlpatterns += [
        path("", include(private_router.urls)),
    ]
if GATEWAY_TYPE == "PUBLIC":
    urlpatterns += [
        path("", include(public_router.urls)),
    ]
if GATEWAY_TYPE == "SELF":
    urlpatterns += [
        path("", include(self_router.urls)),
    ]
if GATEWAY_TYPE == "SUPPORT":
    urlpatterns += [
        path("", include(support_router.urls)),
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
        path("ht/", include("health_check.urls", namespace="health_check")),
    ]
if GATEWAY_TYPE == "TEST":
    urlpatterns += [
        path("liveness/", liveness),
        path("ht/", include("health_check.urls", namespace="health_check")),
        path("_api/", include(private_router.urls)),
        path("support/", include(support_router.urls)),
        path("api/", include(public_router.urls)),
        path("self/", include(self_router.urls)),
        path("admin/", admin.site.urls),
        path("", include("backend.srvs.gateway.frontend.urls")),
        path("", include("backend.srvs.gateway.auth.urls")),
        path("", include("allauth.urls")),
        path("", include("allauth_2fa.urls")),
    ]

if settings.DEBUG:
    from drf_spectacular.views import (
        SpectacularAPIView,
        SpectacularRedocView,
        SpectacularSwaggerView,
    )

    urlpatterns += [
        path(
            "api-auth/",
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
