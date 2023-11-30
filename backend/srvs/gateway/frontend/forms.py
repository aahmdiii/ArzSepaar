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
from django.contrib.auth.forms import (
    AuthenticationForm,
    UserCreationForm,
)
from django.core.exceptions import (
    ValidationError,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    ReferralLink,
)


class UserRegisterForm(UserCreationForm):
    phone = forms.CharField(max_length=15)
    shop = forms.CharField(max_length=20)
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
    referral = forms.UUIDField(
        required=False,
        error_messages={
            "invalid": "Referral Link is invalid",
        },
    )

    def clean_email(self: Self):
        email = self.cleaned_data.get("email")
        if get_user_model().objects.filter(email=email).exists():
            raise ValidationError("email already exists.")
        return email

    def clean_phone(self: Self):
        phone = self.cleaned_data.get("phone")
        if get_user_model().objects.filter(phone=phone).exists():
            raise ValidationError("phone already exists.")
        return phone

    def clean_referral(self: Self):
        referral_id = self.cleaned_data.get("referral")
        referral = None
        if referral_id:
            referral = ReferralLink.objects.filter(id=referral_id)
            if not referral.exists():
                raise ValidationError("Referral Link is invalid")
            referral = referral.first()
        return referral

    class Meta:
        model = get_user_model()
        fields = [
            "first_name",
            "last_name",
            "email",
            "shop",
            "phone",
            "password1",
            "password2",
            "referral",
        ]


class UserLoginForm(AuthenticationForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
