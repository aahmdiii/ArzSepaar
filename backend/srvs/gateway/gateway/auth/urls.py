from django.urls import path

from backend.srvs.gateway.gateway.auth.views import (
    LoginView,
    SignUpView,
    referral_view,
)

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
    path("login/", LoginView.as_view(), name="login"),
    path("ref/<str:referral_slug>/", referral_view, name="referral"),
]
