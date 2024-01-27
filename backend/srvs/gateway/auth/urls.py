from allauth.account.views import (
    PasswordChangeView,
)
from django.urls import (
    path,
    reverse_lazy,
)
from django.views.generic import (
    TemplateView,
)

from backend.srvs.gateway.auth.views import (
    SignUpView,
    referral_view,
)

urlpatterns = [
    path("signup", SignUpView.as_view(), name="signup"),
    path(
        "password/change",
        PasswordChangeView.as_view(
            success_url=reverse_lazy("account_change_password_done"),
        ),
        name="account_change_password",
    ),
    path(
        "password/reset/key",
        PasswordChangeView.as_view(
            success_url=reverse_lazy("account_reset_password_from_key_done"),
        ),
        name="account_reset_password_from_key",
    ),
    path(
        "password/change/done",
        TemplateView.as_view(template_name="account/password_change_done.html"),
        name="account_change_password_done",
    ),
    path("ref/<str:referral_slug>", referral_view, name="referral"),
]
