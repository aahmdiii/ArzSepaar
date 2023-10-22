from allauth.account.forms import LoginForm, SignupForm
from captcha.fields import ReCaptchaField
from captcha.widgets import ReCaptchaV2Checkbox
from django import forms
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from phonenumber_field.formfields import PhoneNumberField

from backend.srvs.gateway.api.models import ReferralLink


class UserRegisterForm(SignupForm):
    phone = PhoneNumberField()
    shop = forms.CharField(max_length=20)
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
            "first_name",
            "last_name",
            "email",
            "shop",
            "phone",
            "password1",
            "password2",
            "referral",
        ]

    def clean_phone(self):
        phone = self.cleaned_data.get("phone")
        if get_user_model().objects.filter(phone=phone).exists():
            raise ValidationError("phone already exists.")
        return phone

    def clean_referral(self):
        referral_id = self.cleaned_data.get("referral")
        referral = None
        if referral_id:
            referral = ReferralLink.objects.filter(id=referral_id)
            if not referral.exists():
                raise ValidationError("Referral Link is invalid")
            referral = referral.first()
        return referral

    def save(self, request):
        user = super().save(request)
        user.referral_link = self.cleaned_data["referral"]
        user.save()
        return user


class UserLoginForm(LoginForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
