from django.urls import path

from backend.srvs.gateway.gateway.frontend.views import (
    LoginView,
    SignUpView,
    en_index,
    moon,
    referral_view,
    ru_index,
)

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
    path("", en_index, name="home"),
    path("ru/", ru_index, name="ru_home"),
    path("", ru_index, name="services"),
    path("", ru_index, name="contacts"),
    path("", ru_index, name="aml"),
    path("", ru_index, name="pdp"),
    path("", ru_index, name="cmp"),
    path("panel/", moon, name="panel"),
    path("pay/", moon, name="pay"),
    path("payment/", moon, name="payment"),
    path("invoice/", moon, name="invoice"),
    path("login/", LoginView.as_view(), name="login"),
    path("ref/", referral_view, name="referral"),
]
