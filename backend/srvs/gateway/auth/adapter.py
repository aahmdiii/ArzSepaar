from allauth_2fa.adapter import (
    OTPAdapter,
)

from backend.srvs.gateway.auth.settings import (
    MERCHANT_LOGIN_REDIRECT_URL,
    SUPPORT_GROUPS,
    SUPPORT_LOGIN_REDIRECT_URL,
)


class AccountAdapter(OTPAdapter):
    def get_login_redirect_url(self, request):
        if request.user.groups.filter(name__in=SUPPORT_GROUPS).exists():
            return SUPPORT_LOGIN_REDIRECT_URL

        return MERCHANT_LOGIN_REDIRECT_URL

    def get_signup_redirect_url(self, request):
        if request.user.groups.filter(name__in=SUPPORT_GROUPS).exists():
            return SUPPORT_LOGIN_REDIRECT_URL

        return MERCHANT_LOGIN_REDIRECT_URL
