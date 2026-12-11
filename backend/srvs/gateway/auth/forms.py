from datetime import (
    datetime,
)
from math import (
    ceil,
)

from allauth.account.forms import (
    LoginForm,
    ResetPasswordForm,
    SignupForm,
)
from allauth_2fa.forms import (
    TOTPAuthenticateForm,
)
from django import (
    forms,
)
from django.contrib.auth import (
    get_user_model,
)
from django.core.exceptions import (
    ValidationError,
)
from django.core.validators import (
    RegexValidator,
)
from django.forms import (
    CharField,
    Form,
    IntegerField,
    ModelForm,
)
from django.utils import (
    timezone,
)
from django_otp import (
    devices_for_user,
)
from phonenumber_field.formfields import (
    PhoneNumberField,
)
from turnstile.fields import (
    TurnstileField,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    ReferralLink,
    User,
)
from backend.srvs.gateway.core.settings import (
    REGEX_VALIDATOR_STRING,
)
from backend.srvs.gateway.settings import (
    OTP_MAX_THROTTLING_FAILURE_COUNT,
)

REGEX_VALIDATOR = RegexValidator(REGEX_VALIDATOR_STRING)


class UserRegisterForm(SignupForm):
    turnstile = TurnstileField()
    referral = forms.UUIDField(
        required=False,
        error_messages={
            "invalid": "Referral Link is invalid",
        },
    )

    class Meta:
        model = get_user_model()
        fields = [
            "email",
            "password1",
            "password2",
            "referral",
        ]

    def clean_referral(self: Self):
        referral_id = self.cleaned_data.get("referral")
        referral = None
        if referral_id:
            referral = ReferralLink.objects.filter(id=referral_id)
            if not referral.exists():
                raise ValidationError("Referral Link is invalid")
            referral = referral.first()
        return referral

    def save(self: Self, request):
        user = super().save(request)
        user.referral_link = self.cleaned_data["referral"]
        user.save()
        return user


class UserGreetingsForm(ModelForm):
    shop_name = CharField(
        required=True,
        validators=[RegexValidator("^[a-zA-Z1-9 ]{2,32}$")],
        label="Enter the name of your store",
        widget=forms.TextInput(
            attrs={
                "placeholder": "Name*",
                "class": "shop_name_input",
            },
        ),
        error_messages={
            "invalid": "Allowed characters are alphabets, numbers and space.",
        },
    )
    country = CharField(
        required=True,
        label="Choose your jurisdiction country",
        widget=forms.TextInput(
            attrs={
                "placeholder": "Country",
                "class": "country_input",
            },
        ),
    )
    website = CharField(
        required=True,
        label="Provide a link to your project or website",
        widget=forms.TextInput(
            attrs={
                "placeholder": "Link",
                "class": "link_input",
            },
        ),
    )

    class Meta:
        model = User
        fields = [
            "shop_name",
            "country",
            "website",
        ]

    def save(self: Self, commit=True):
        user = self.instance
        user.default_shop.name = self.cleaned_data.get("shop_name")
        user.country = self.cleaned_data.get("country")
        user.default_shop.website_link = self.cleaned_data.get("website")

        user.save()
        user.default_shop.save()


class PhoneEnterForm(Form):
    phone = PhoneNumberField(
        required=True,
        widget=forms.TextInput(
            attrs={
                "placeholder": "Phone number",
            },
        ),
    )


class PhoneVerificationForm(Form):
    verification_code = IntegerField(
        required=True,
        min_value=0,
        widget=forms.TextInput(
            attrs={
                "placeholder": "Verification code",
            },
        ),
    )


class UserLoginForm(LoginForm):
    turnstile = TurnstileField()


class UserResetPasswordForm(ResetPasswordForm):
    turnstile = TurnstileField()


class ArzSepaarTOTPAuthenticateForm(TOTPAuthenticateForm):
    """
    Login token form that tells a throttled user to wait.

    django-otp answers both a wrong code and a throttled device with the same
    "Invalid token" message, so someone who is merely locked out keeps
    retrying — and every attempt doubles the delay. Cap the accumulated
    failure count and state the remaining wait explicitly instead.
    """

    def clean(self: Self) -> dict:
        self._cap_throttling()

        locked_until = self._locked_until()
        if locked_until is not None:
            seconds = max(1, ceil((locked_until - timezone.now()).total_seconds()))
            message = f"Too many attempts. Please wait {seconds} seconds and try again."
            raise ValidationError(message, code="otp_throttled")

        return super().clean()

    def _cap_throttling(self: Self) -> None:
        """Keep the back-off within OTP_MAX_THROTTLING_FAILURE_COUNT."""
        for device in devices_for_user(self.user):
            if device.throttling_failure_count > OTP_MAX_THROTTLING_FAILURE_COUNT:
                device.throttling_failure_count = OTP_MAX_THROTTLING_FAILURE_COUNT
                device.save(update_fields=["throttling_failure_count"])

    def _locked_until(self: Self) -> datetime | None:
        """When the earliest device unlocks, or None if any of them is ready."""
        locked_until = []
        for device in devices_for_user(self.user):
            allowed, data = device.verify_is_allowed()
            if allowed:
                return None
            if data and data.get("locked_until"):
                locked_until.append(data["locked_until"])

        return min(locked_until, default=None)
