from django.urls import path

from sun.applications.gateway.gateway.payment.views import (
    OrderView,
    networks_view,
    prices_view,
)

urlpatterns = [
    path("shops/", prices_view, name="shops"),
    path("networks/", networks_view, name="networks"),
    path("orders/", OrderView.as_view({"post": "generate"}), name="orders"),
]
