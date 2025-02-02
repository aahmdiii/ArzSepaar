from allauth.account.views import (
    PasswordChangeView,
    confirm_email,
    password_reset_from_key,
)
from django.urls import (
    re_path,
    reverse_lazy,
)
from django.views.generic import (
    TemplateView,
)

from backend.srvs.gateway.auth.views import (
    GreetingsIntroView,
    GreetingsOneView,
    GreetingsThreeView,
    GreetingsTwoView,
    SignUpView,
    google_analytics_view,
    google_tags_view,
    kyc_view,
    referral_view,
)

urlpatterns = [
    re_path(r"signup/?$", SignUpView.as_view(), name="signup"),
    re_path(
        r"password/change/?$",
        PasswordChangeView.as_view(
            success_url=reverse_lazy("account_change_password_done"),
        ),
        name="account_change_password",
    ),
    re_path(
        r"^password/reset/key/(?P<uidb36>[0-9A-Za-z]+)-(?P<key>[0-9A-Za-z]+)/?$",
        password_reset_from_key,
        name="account_reset_password_from_key",
    ),
    re_path(
        r"^confirm-email/(?P<key>[-:\w]+)/?$",
        confirm_email,
        name="account_confirm_email",
    ),
    re_path(
        r"password/change/done/?$",
        TemplateView.as_view(template_name="account/password_change_done.html"),
        name="account_change_password_done",
    ),
    re_path(r"ref/(?P<referral_slug>[-\w]+)/?$", referral_view, name="referral"),
    re_path(r"kyc/?$", kyc_view, name="kyc"),
    re_path(r"google_tags/?$", google_tags_view, name="google_tags"),
    re_path(r"google_analytics/?$", google_analytics_view, name="google_analytics"),
    re_path(
        r"greetings/intro/?$",
        GreetingsIntroView.as_view(),
        name="greetings_intro",
    ),
    re_path(r"greetings/one/?$", GreetingsOneView.as_view(), name="greetings_one"),
    re_path(r"greetings/two/?$", GreetingsTwoView.as_view(), name="greetings_two"),
    re_path(
        r"greetings/three/?$",
        GreetingsThreeView.as_view(),
        name="greetings_three",
    ),
]
