from rest_framework.routers import BaseRouter
from rest_framework_nested import routers

from backend.srvs.gateway.public.views import (
    DataViewSet,
    DonationLinkViewSet,
    InvoiceViewSet,
    PaymentViewSet,
    PosLinkViewSet,
    SubscriptionCustomerViewSet,
)
from backend.srvs.gateway.settings import DEBUG

public_router: BaseRouter

public_router = routers.DefaultRouter() if DEBUG else routers.SimpleRouter()

public_router.register(r"invoices", InvoiceViewSet, basename="invoices")
public_router.register(r"payments", PaymentViewSet, basename="payments")
public_router.register(r"donation-links", DonationLinkViewSet, basename="donation_links")
public_router.register(r"subscription-customers", SubscriptionCustomerViewSet, basename="subscription_customers")
public_router.register(r"pos-links", PosLinkViewSet, basename="pos_links")
if DEBUG:
    public_router.register(r"data", DataViewSet, basename="data")
