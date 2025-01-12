from rest_framework.routers import (
    BaseRouter,
)
from rest_framework_nested import (
    routers,
)

from backend.srvs.gateway.public.views import (
    DataViewSet,
    DonationLinkViewSet,
    FiatPaymentViewSet,
    InvoiceViewSet,
    PaymentViewSet,
    PosLinkViewSet,
    SubscriptionCustomerViewSet,
)
from backend.srvs.gateway.settings import (
    DEBUG,
)

public_router: BaseRouter

public_router = routers.DefaultRouter() if DEBUG else routers.SimpleRouter()

public_router.register(
    r"invoices",
    InvoiceViewSet,
    basename="invoices",
)
public_router.register(
    r"payments",
    PaymentViewSet,
    basename="payments",
)
public_router.register(
    r"fiat-payments",
    FiatPaymentViewSet,
    basename="fiat_payments",
)
public_router.register(
    r"donation-links",
    DonationLinkViewSet,
    basename="donation_links",
)
public_router.register(
    r"subscription-customers",
    SubscriptionCustomerViewSet,
    basename="subscription_customers",
)
public_router.register(
    r"pos-links",
    PosLinkViewSet,
    basename="pos_links",
)
if DEBUG:
    public_router.register(
        r"data",
        DataViewSet,
        basename="data",
    )

invoice_router = routers.NestedSimpleRouter(
    public_router,
    r"invoices",
    lookup="invoice",
)
invoice_router.register(
    r"payments",
    InvoiceViewSet.PaymentViewSet,
    basename="checkout_invoice_payments",
)

donation_router = routers.NestedSimpleRouter(
    public_router,
    r"donation-links",
    lookup="donation",
)
donation_router.register(
    r"payments",
    DonationLinkViewSet.PaymentViewSet,
    basename="checkout_donation_payments",
)

pos_link_router = routers.NestedSimpleRouter(
    public_router,
    r"pos-links",
    lookup="pos",
)
pos_link_router.register(
    r"payments",
    PosLinkViewSet.PaymentViewSet,
    basename="checkout_pos_payments",
)

subscription_customer_router = routers.NestedSimpleRouter(
    public_router,
    r"subscription-customers",
    lookup="subscription_customer",
)
subscription_customer_router.register(
    r"payments",
    SubscriptionCustomerViewSet.PaymentViewSet,
    basename="checkout_subscription_customer_payments",
)
