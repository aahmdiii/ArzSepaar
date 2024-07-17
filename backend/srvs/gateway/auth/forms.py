from allauth.account.forms import (
    LoginForm,
    ResetPasswordForm,
    SignupForm,
)
from captcha.fields import (
    ReCaptchaField,
)
from captcha.widgets import (
    ReCaptchaV2Checkbox,
)
from django import (
    forms,
)
from phonenumber_field.formfields import PhoneNumberField

from backend.srvs.gateway.core.settings import REGEX_VALIDATOR_STRING
from django.contrib.auth import (
    get_user_model,
)
from django.core.exceptions import (
    ValidationError,
)
from django.core.validators import RegexValidator
from django.forms import CharField, Form, IntegerField
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    ReferralLink,
    User,
)

REGEX_VALIDATOR = RegexValidator(REGEX_VALIDATOR_STRING)



class UserRegisterForm(SignupForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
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


class UserGreetingsForm(Form):
    shop_name = CharField(required=True, validators=[REGEX_VALIDATOR])
    country = CharField(required=True)
    website = CharField(required=True)

    def save(self: Self, request):
        user = User.objects.get(id=request.user.id)

        user.default_shop.name = self.cleaned_data.get("shop_name")
        user.country = self.cleaned_data.get("country")
        user.default_shop.website_link = self.cleaned_data.get("website")

        user.save()
        user.default_shop.save()


class PhoneEnterForm(Form):
    phone = PhoneNumberField(required=True)


class PhoneVerificationForm(Form):
    verification_code = IntegerField(required=True, min_value=0)


class UserLoginForm(LoginForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)


class UserResetPasswordForm(ResetPasswordForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
