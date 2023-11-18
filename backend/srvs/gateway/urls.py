from django.conf import settings
from django.contrib import admin
from django.urls import (
    URLPattern,
    URLResolver,
    include,
    path,
)
from rest_framework.routers import BaseRouter
from rest_framework_nested import routers

from backend.srvs.gateway.api.views import (
    BlockViewSet,
    CoinViewSet,
    ConversionViewSet,
    CurrencyViewSet,
    HookViewSet,
    InvoiceViewSet,
    MerchantSessionViewSet,
    MerchantShopViewSet,
    MerchantUserViewSet,
    NetworkViewSet,
    PaymentViewSet,
    PublicDataViewSet,
    PublicDonationLinkViewSet,
    PublicInvoiceViewSet,
    PublicPaymentViewSet,
    PublicPosLinkViewSet,
    PublicSubscriptionCustomerViewSet,
    SubscriptionCustomerViewSet,
    SupportConversionViewSet,
    SupportCurrencyViewSet,
    SupportDonationLinkViewSet,
    SupportHookViewSet,
    SupportInvoiceViewSet,
    SupportNetworkViewSet,
    SupportPaymentViewSet,
    SupportPosLinkViewSet,
    SupportSessionViewSet,
    SupportShopIPViewSet,
    SupportShopViewSet,
    SupportShopWalletViewSet,
    SupportSubscriptionViewSet,
    SupportTransactionViewSet,
    SupportUserViewSet,
    SupportWalletViewSet,
    SupportWithdrawalViewSet,
    TransactionViewSet,
    UsersViewSet,
    WithdrawalViewSet,
)
from backend.srvs.gateway.health.views import liveness
from backend.srvs.gateway.settings import DEBUG, GATEWAY_TYPE

private_router: BaseRouter
public_router: BaseRouter
merchant_router: BaseRouter
support_router: BaseRouter

if settings.DEBUG:
    private_router = routers.DefaultRouter()
    public_router = routers.DefaultRouter()
    merchant_router = routers.DefaultRouter()
    support_router = routers.DefaultRouter()
else:
    private_router = routers.SimpleRouter()
    public_router = routers.SimpleRouter()
    merchant_router = routers.SimpleRouter()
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

merchant_router.register(r"profile", MerchantUserViewSet, basename="merchant_profile")
merchant_router.register(r"sessions", MerchantSessionViewSet, basename="merchant_sessions")

merchant_router.register(r"shops", MerchantShopViewSet, basename="merchant_shops")
shop_router = routers.NestedSimpleRouter(merchant_router, r"shops", lookup="shop")
shop_router.register(r"donation-links", MerchantShopViewSet.MerchantDonationLinkViewSet, basename="merchant_donation_links")
shop_router.register(r"subscriptions", MerchantShopViewSet.MerchantSubscriptionViewSet, basename="merchant_subscriptions")
shop_router.register(r"pos-links", MerchantShopViewSet.MerchantPosLinkViewSet, basename="merchant_pos_links")
shop_router.register(
    r"daily-currencies-deposits",
    MerchantShopViewSet.MerchantDailyCurrenciesDepositViewSet,
    basename="merchant_daily_currencies_deposits",
)
shop_router.register(r"daily-deposits", MerchantShopViewSet.MerchantDailyDepositViewSet, basename="merchant_daily_deposits")
shop_router.register(
    r"monthly-deposits",
    MerchantShopViewSet.MerchantMonthlyDepositViewSet,
    basename="merchant_monthly_deposits",
)
shop_router.register(
    r"affiliate-deposits",
    MerchantShopViewSet.MerchantAffiliateDepositViewSet,
    basename="merchant_affiliate_deposits",
)
shop_router.register(
    r"affiliate-referrals",
    MerchantShopViewSet.MerchantAffiliateReferralViewSet,
    basename="merchant_affiliate-referrals",
)
shop_router.register(r"payments", MerchantShopViewSet.MerchantPaymentsViewSet, basename="merchant_payments")
shop_router.register(r"invoices", MerchantShopViewSet.MerchantInvoicesViewSet, basename="merchant_invoices")
shop_router.register(r"conversions", MerchantShopViewSet.MerchantConversionsViewSet, basename="merchant_conversions")
shop_router.register(r"withdrawals", MerchantShopViewSet.MerchantWithdrawalsViewSet, basename="merchant_withdrawals")
shop_router.register(
    r"affiliate-withdrawals",
    MerchantShopViewSet.MerchantAffiliateWithdrawalsViewSet,
    basename="merchant_affiliate_withdrawals",
)
shop_router.register(
    r"mass-withdrawals",
    MerchantShopViewSet.MerchantMassWithdrawalViewSet,
    basename="merchant_mass_withdrawals",
)
shop_router.register(r"referral-links", MerchantShopViewSet.MerchantReferralLinkViewSet, basename="merchant_referral_links")
shop_router.register(
    r"shops-currencies",
    MerchantShopViewSet.MerchantShopCurrencyViewSet,
    basename="merchant_shops_currencies",
)
shop_router.register(r"members", MerchantShopViewSet.MerchantMemberViewSet, basename="merchant_members")
shop_router.register(r"tokens", MerchantShopViewSet.MerchantShopTokenViewSet, basename="merchant_tokens")
shop_router.register(r"shop-wallets", MerchantShopViewSet.MerchantShopWalletViewSet, basename="merchant_shop_wallets")
shop_router.register(r"shop-ips", MerchantShopViewSet.MerchantShopIPViewSet, basename="merchant_shop_ips")

support_router.register(r"users", SupportUserViewSet, basename="support_users")
support_router.register(r"sessions", SupportSessionViewSet, basename="support_sessions")
support_router.register(r"shops", SupportShopViewSet, basename="support_shops")
support_router.register(r"shop-ips", SupportShopIPViewSet, basename="support_ips")
support_router.register(r"shop-wallets", SupportShopWalletViewSet, basename="support_shop_wallets")
support_router.register(r"currencies", SupportCurrencyViewSet, basename="support_currencies")
support_router.register(r"invoices", SupportInvoiceViewSet, basename="support_invoices")
support_router.register(r"donation-links", SupportDonationLinkViewSet, basename="support_donation_links")
support_router.register(r"pos-links", SupportPosLinkViewSet, basename="support_pos_links")
support_router.register(r"subscriptions", SupportSubscriptionViewSet, basename="support_subscriptions")
support_router.register(r"payments", SupportPaymentViewSet, basename="support_payments")
support_router.register(r"withdrawals", SupportWithdrawalViewSet, basename="support_withdrawal")
support_router.register(r"conversions", SupportConversionViewSet, basename="support_conversion")
support_router.register(r"transactions", SupportTransactionViewSet, basename="support_conversion")
support_router.register(r"networks", SupportNetworkViewSet, basename="support_networks")
support_router.register(r"hooks", SupportHookViewSet, basename="support_hooks")
support_router.register(r"wallets", SupportWalletViewSet, basename="support_wallets")

support_shop_router = routers.NestedSimpleRouter(support_router, r"shops", lookup="shop")
support_shop_router.register(r"members", SupportShopViewSet.SupportMemberViewSet, basename="support_members")
support_shop_router.register(r"tokens", SupportShopViewSet.SupportShopTokenViewSet, basename="support_tokens")
support_shop_router.register(
    r"referral-links",
    SupportShopViewSet.SupportReferralLinkViewSet,
    basename="support_referral_links")
support_shop_router.register(
    r"currencies",
    SupportShopViewSet.SupportShopCurrencyViewSet,
    basename="support_shops_currencies",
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
        path("ht/", include("health_check.urls", namespace="health_check")),
    ]
if GATEWAY_TYPE == "TEST":
    urlpatterns += [
        path("liveness/", liveness),
        path("ht/", include("health_check.urls", namespace="health_check")),
        path("_api/", include(private_router.urls)),
        path("support/", include(support_router.urls)),
        path("support/", include(support_shop_router.urls)),
        path("api/", include(public_router.urls)),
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
        path("schema/", SpectacularAPIView.as_view(patterns=swagger_urls), name="schema"),
        path("", SpectacularRedocView.as_view(url_name="schema"), name="schema-redoc"),
    ]
elif settings.DEBUG:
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
