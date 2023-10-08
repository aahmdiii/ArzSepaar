from django.contrib.auth.views import PasswordResetView
from django.urls import path

from backend.srvs.gateway.auth.views import (
    LoginView,
    SignUpView,
    referral_view,
)

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
    path("login/", LoginView.as_view(), name="login"),
    path("ref/<str:referral_slug>/", referral_view, name="referral"),
    path(
        "password_reset/",
        PasswordResetView.as_view(
            html_email_template_name="registration/password_reset_email.html",
        ),
        name="password_reset",
    ),

]
