from rest_framework.routers import BaseRouter
from rest_framework_nested import routers

from backend.srvs.gateway import settings
from backend.srvs.gateway.support.views import (
    ConversionViewSet,
    CurrencyViewSet,
    DonationLinkViewSet,
    HookViewSet,
    InvoiceViewSet,
    NetworkViewSet,
    PaymentViewSet,
    PosLinkViewSet,
    SessionViewSet,
    ShopIPViewSet,
    ShopViewSet,
    ShopWalletViewSet,
    SubscriptionViewSet,
    TransactionViewSet,
    UserViewSet,
    WalletViewSet,
    WithdrawalViewSet,
)

support_router: BaseRouter

if settings.DEBUG:
    support_router = routers.DefaultRouter()
else:
    support_router = routers.SimpleRouter()

support_router.register(
    r"users",
    UserViewSet,
    basename="support_users",
)
support_router.register(
    r"sessions",
    SessionViewSet,
    basename="support_sessions",
)
support_router.register(
    r"shops",
    ShopViewSet,
    basename="support_shops",
)
support_router.register(
    r"shop-ips",
    ShopIPViewSet,
    basename="support_ips",
)
support_router.register(
    r"shop-wallets",
    ShopWalletViewSet,
    basename="support_shop_wallets",
)
support_router.register(
    r"currencies",
    CurrencyViewSet,
    basename="support_currencies",
)
support_router.register(
    r"invoices",
    InvoiceViewSet,
    basename="support_invoices",
)
support_router.register(
    r"donation-links",
    DonationLinkViewSet,
    basename="support_donation_links",
)
support_router.register(
    r"pos-links",
    PosLinkViewSet,
    basename="support_pos_links",
)
support_router.register(
    r"subscriptions",
    SubscriptionViewSet,
    basename="support_subscriptions",
)
support_router.register(
    r"payments",
    PaymentViewSet,
    basename="support_payments",
)
support_router.register(
    r"withdrawals",
    WithdrawalViewSet,
    basename="support_withdrawal",
)
support_router.register(
    r"conversions",
    ConversionViewSet,
    basename="support_conversion",
)
support_router.register(
    r"transactions",
    TransactionViewSet,
    basename="support_conversion",
)
support_router.register(
    r"networks",
    NetworkViewSet,
    basename="support_networks",
)
support_router.register(
    r"hooks",
    HookViewSet,
    basename="support_hooks",
)
support_router.register(
    r"wallets",
    WalletViewSet,
    basename="support_wallets",
)

support_shop_router = routers.NestedSimpleRouter(
    support_router,
    r"shops",
    lookup="shop",
)
support_shop_router.register(
    r"members",
    ShopViewSet.MemberViewSet,
    basename="support_members",
)
support_shop_router.register(
    r"tokens",
    ShopViewSet.ShopTokenViewSet,
    basename="support_tokens",
)
support_shop_router.register(
    r"referral-links",
    ShopViewSet.ReferralLinkViewSet,
    basename="support_referral_links",
)
support_shop_router.register(
    r"currencies",
    ShopViewSet.ShopCurrencyViewSet,
    basename="support_shops_currencies",
)
