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
from phonenumber_field.formfields import (
    PhoneNumberField,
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
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)


class UserResetPasswordForm(ResetPasswordForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
