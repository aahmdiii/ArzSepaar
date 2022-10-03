from django.urls import path

from sun.applications.gateway.gateway.frontend.views import SignUpView, PaymentView

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
    path("payment/", PaymentView.as_view(), name="payment"),
]
