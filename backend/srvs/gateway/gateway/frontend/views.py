from typing import Any

from django.contrib.auth.views import (
    LoginView as DjangoLoginView,
)
from django.contrib.auth.views import (
    RedirectURLMixin,
)
from django.http import (
    HttpResponse,
)
from django.shortcuts import (
    redirect,
    render,
)
from django.urls import reverse
from django.views.generic.edit import CreateView
from rest_framework.authtoken.models import Token

from backend.srvs.gateway.gateway.account.models import User
from backend.srvs.gateway.gateway.crypto.models import Shop
from backend.srvs.gateway.gateway.frontend.forms import (
    UserLoginForm,
    UserRegisterForm,
)
from backend.srvs.gateway.gateway.settings import LOGIN_URL


class SignUpView(RedirectURLMixin, CreateView):
    form_class = UserRegisterForm
    template_name = "registration/signup.html"

    def get_success_url(self):
        return LOGIN_URL

    def form_valid(self, form) -> HttpResponse:
        user: User = form.instance

        form.instance.username = user.email
        response = super().form_valid(form)

        shop_title = form.cleaned_data["shop"]
        shop = Shop.objects.create(name=shop_title, owner_id=user.id, default=True)
        shop.save()
        Token.objects.create(user=user)

        return response


class LoginView(DjangoLoginView):
    form_class = UserLoginForm

    def render_to_response(
        self, context: dict[str, Any], **response_kwargs: Any,
    ) -> HttpResponse:
        if self.request.user.is_authenticated:
            return redirect(reverse("panel"))
        return super().render_to_response(context, **response_kwargs)


def en_index(request):
    return render(request, "landing/en/index.html")


def ru_index(request):
    return render(request, "landing/ru/index.html")


def moon(request):
    return render(request, "moon/index.html")
