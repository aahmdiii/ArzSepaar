from allauth.account.models import (
    EmailAddress,
)
from allauth.socialaccount.adapter import (
    DefaultSocialAccountAdapter,
)
from allauth_2fa.adapter import (
    OTPAdapter,
)
from django.urls import (
    reverse,
)

from backend.srvs.gateway.auth.settings import (
    MERCHANT_LOGIN_REDIRECT_URL,
    SUPPORT_GROUPS,
    SUPPORT_LOGIN_REDIRECT_URL,
)
from backend.srvs.gateway.core.exceptions import (
    ReferralLinkNotFound,
)
from backend.srvs.gateway.core.models import (
    ReferralLink,
    User,
)
from backend.srvs.gateway.core.utils import (
    CLIENT_IP_MODE_ENFORCE,
    client_ip_mode,
    soft_client_ip,
)


class AccountAdapter(OTPAdapter):
    def get_client_ip(self, request):
        # allauth keys its anonymous rate limits (signup, password reset, ...)
        # by this value; its default takes the left-most X-Forwarded-For element
        # and stays the fallback, so an unexpected topology never merges buckets.
        if client_ip_mode() == CLIENT_IP_MODE_ENFORCE:
            address = soft_client_ip(request)
            if address:
                return address
        return super().get_client_ip(request)

    def get_login_redirect_url(self, request):
        user = User.objects.get(id=request.user.id)

        if user.groups.filter(name__in=SUPPORT_GROUPS).exists():
            return SUPPORT_LOGIN_REDIRECT_URL

        if user.greetings_at is None:
            return reverse("greetings_intro")

        return MERCHANT_LOGIN_REDIRECT_URL

    def get_signup_redirect_url(self, request):
        if request.user.groups.filter(name__in=SUPPORT_GROUPS).exists():
            return SUPPORT_LOGIN_REDIRECT_URL

        user = User.objects.get(id=request.user.id)
        if user.greetings_at is None:
            return reverse("greetings_intro")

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

    def populate_user(self, request, sociallogin, data):
        user = super().populate_user(request, sociallogin, data)

        referral_slug = self.request.COOKIES.get("referral")
        if not referral_slug:
            return user

        try:
            referral: ReferralLink = ReferralLink.objects.get(slug=referral_slug)
        except ReferralLink.DoesNotExist:
            raise ReferralLinkNotFound(
                detail=f"Referral {referral_slug} was not found.",
            )

        user.referral_link = referral

        return user
