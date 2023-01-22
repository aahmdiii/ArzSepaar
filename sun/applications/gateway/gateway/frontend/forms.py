from captcha.fields import ReCaptchaField
from captcha.widgets import ReCaptchaV2Checkbox
from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm, UsernameField

from sun.applications.gateway.gateway.account.models import User
from sun.applications.gateway.gateway.crypto.models import Shop


class UserRegisterForm(UserCreationForm):
    phone = forms.CharField(max_length=15)
    shop = forms.CharField(max_length=20)
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)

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

    def clean(self) -> dict:
        cleaned_data = super().clean()
        shop = cleaned_data.get("shop")

        user_name = cleaned_data.get("email")

        if User.objects.filter(username=user_name).first() is not None:
            self.add_error(
                "email",
                forms.ValidationError(
                    "There is an existing user with inserted email address!",
                    code="invalid",
                ),
            )

        if Shop.objects.filter(name=shop).first() is not None:
            self.add_error(
                "shop",
                forms.ValidationError("Shop Already Exists!", code="invalid"),
            )

        # set username
        cleaned_data["username"] = user_name

        return cleaned_data


class UserLoginForm(AuthenticationForm):
    captcha = ReCaptchaField(widget=ReCaptchaV2Checkbox)
