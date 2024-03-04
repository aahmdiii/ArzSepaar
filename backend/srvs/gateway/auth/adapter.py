from allauth.account.models import (
    EmailAddress,
)
from allauth.socialaccount.adapter import (
    DefaultSocialAccountAdapter,
)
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


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    def pre_social_login(self, request, sociallogin):
        # social account already exists, so this is just a login
        if sociallogin.is_existing:
            return

        # some social logins don't have an email address
        if not sociallogin.email_addresses:
            return

        # find the first verified email that we get from this sociallogin
        verified_email = None
        for email in sociallogin.email_addresses:
            if email.verified:
                verified_email = email
                break

        # no verified emails found, nothing more to do
        if not verified_email:
            return

        # check if given email address already exists as a verified email on
        # an existing user's account
        try:
            existing_email = EmailAddress.objects.get(
                email__iexact=email.email,
                verified=True,
            )
        except EmailAddress.DoesNotExist:
            return

        # if it does, connect this new social login to the existing user
        sociallogin.connect(request, existing_email.user)
