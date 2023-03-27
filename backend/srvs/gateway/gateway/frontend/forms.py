from captcha.fields import ReCaptchaField
from captcha.widgets import ReCaptchaV2Checkbox
from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.core.exceptions import ValidationError


class UserRegisterForm(UserCreationForm):
    phone = forms.CharField(max_length=15)
    shop = forms.CharField(max_length=20)
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)

    def clean_email(self):
        email = self.cleaned_data.get("email")
        if get_user_model().objects.filter(email=email).exists():
            raise ValidationError("email already exists.")
        return email

    def clean_phone(self):
        phone = self.cleaned_data.get("phone")
        if get_user_model().objects.filter(phone=phone).exists():
            raise ValidationError("phone already exists.")
        return phone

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
        ]


class UserLoginForm(AuthenticationForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
