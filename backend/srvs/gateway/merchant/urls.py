from rest_framework.routers import BaseRouter
from rest_framework_nested import routers

from backend.srvs.gateway import settings
from backend.srvs.gateway.merchant.views import (
    SessionViewSet,
    ShopViewSet,
    UserViewSet,
)

merchant_router: BaseRouter

if settings.DEBUG:
    merchant_router = routers.DefaultRouter()
else:
    merchant_router = routers.SimpleRouter()

merchant_router.register(
    r"profile",
    UserViewSet,
    basename="merchant_profile",
)
merchant_router.register(
    r"sessions",
    SessionViewSet,
    basename="merchant_sessions",
)

merchant_router.register(
    r"shops",
    ShopViewSet,
    basename="merchant_shops",
)
shop_router = routers.NestedSimpleRouter(
    merchant_router,
    r"shops",
    lookup="shop",
)
shop_router.register(
    r"donation-links",
    ShopViewSet.DonationLinkViewSet,
    basename="merchant_donation_links",
)
shop_router.register(
    r"subscriptions",
    ShopViewSet.SubscriptionViewSet,
    basename="merchant_subscriptions",
)
shop_router.register(
    r"pos-links",
    ShopViewSet.PosLinkViewSet,
    basename="merchant_pos_links",
)
shop_router.register(
    r"daily-currencies-deposits",
    ShopViewSet.DailyCurrenciesDepositViewSet,
    basename="merchant_daily_currencies_deposits",
)
shop_router.register(
    r"daily-deposits",
    ShopViewSet.DailyDepositViewSet,
    basename="merchant_daily_deposits",
)
shop_router.register(
    r"monthly-deposits",
    ShopViewSet.MonthlyDepositViewSet,
    basename="merchant_monthly_deposits",
)
shop_router.register(
    r"affiliate-deposits",
    ShopViewSet.AffiliateDepositViewSet,
    basename="merchant_affiliate_deposits",
)
shop_router.register(
    r"affiliate-referrals",
    ShopViewSet.AffiliateReferralViewSet,
    basename="merchant_affiliate-referrals",
)
shop_router.register(
    r"payments",
    ShopViewSet.PaymentsViewSet,
    basename="merchant_payments",
)
shop_router.register(
    r"invoices",
    ShopViewSet.InvoicesViewSet,
    basename="merchant_invoices",
)
shop_router.register(
    r"conversions",
    ShopViewSet.ConversionsViewSet,
    basename="merchant_conversions",
)
shop_router.register(
    r"withdrawals",
    ShopViewSet.WithdrawalsViewSet,
    basename="merchant_withdrawals",
)
shop_router.register(
    r"affiliate-withdrawals",
    ShopViewSet.AffiliateWithdrawalsViewSet,
    basename="merchant_affiliate_withdrawals",
)
shop_router.register(
    r"mass-withdrawals",
    ShopViewSet.MassWithdrawalViewSet,
    basename="merchant_mass_withdrawals",
)
shop_router.register(
    r"referral-links",
    ShopViewSet.ReferralLinkViewSet,
    basename="merchant_referral_links",
)
shop_router.register(
    r"currencies",
    ShopViewSet.ShopCurrencyViewSet,
    basename="merchant_shops_currencies",
)
shop_router.register(
    r"members",
    ShopViewSet.MemberViewSet,
    basename="merchant_members",
)
shop_router.register(
    r"tokens",
    ShopViewSet.ShopTokenViewSet,
    basename="merchant_tokens",
)
shop_router.register(
    r"shop-wallets",
    ShopViewSet.ShopWalletViewSet,
    basename="merchant_shop_wallets",
)
shop_router.register(
    r"shop-ips",
    ShopViewSet.ShopIPViewSet,
    basename="merchant_shop_ips",
)
