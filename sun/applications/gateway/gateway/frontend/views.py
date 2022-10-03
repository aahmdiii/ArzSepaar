from django.db import transaction
from django.http import (
    HttpRequest,
    HttpResponse,
)
from django.shortcuts import (
    redirect,
    render,
)
from django.views import generic

from sun.applications.gateway.gateway.frontend.forms import UserRegisterForm
from sun.applications.gateway.gateway.account.models import User
from sun.applications.gateway.gateway.crypto.models import Shop

from django.http import (
    HttpResponse,
    HttpResponseBadRequest,
    HttpResponseNotFound,
)


class SignUpView(generic.View):
    @staticmethod
    def get(request: HttpRequest) -> HttpResponse:
        if request.user.is_authenticated:
            return redirect("home")
        else:
            return render(
                request,
                template_name="registration/signup.html",
            )

    @staticmethod
    def post(request: HttpRequest) -> HttpResponse:
        if request.user.is_authenticated:
            return redirect("home")

        form = UserRegisterForm(request.POST)

        if not form.is_valid():
            context = {
                "errors": form.errors,
                "form": {
                    "first_name": form.data.get("first_name"),
                    "last_name": form.data.get("last_name"),
                    "email": form.data.get("email"),
                    "phone": form.data.get("phone"),
                    "shop": form.data.get("shop"),

                }
            }
            return render(
                request,
                template_name="registration/signup.html",
                context=context,
            )

        first_name = form.cleaned_data["first_name"]
        last_name = form.cleaned_data["last_name"]
        email = form.cleaned_data["email"]
        phone = form.cleaned_data["phone"]
        password = form.cleaned_data["password1"]
        shop_title = form.cleaned_data["shop"]

        # actually this field is calculated during validation
        # wrt first_name and last_name
        user_name = form.cleaned_data["username"]

        # whenever we try to register new user with related shop
        # it is obliged to make sure both creations be successful
        with transaction.atomic():
            user = User.objects.create_user(
                username=user_name,
                first_name=first_name,
                last_name=last_name,
                email=email,
                phone=phone,
                password=password,
            )
            shop = Shop.objects.create(name=shop_title, owner_id=user.id)
            shop.save()

        return redirect("login")


class PaymentView(generic.View):
    @staticmethod
    def get(request: HttpRequest) -> HttpResponse:
        shop = request.GET.get("shop", default=None)
        price = request.GET.get("price", default=None)
        if shop is None or price is None:
            return HttpResponseBadRequest()

        payload_shop = Shop.objects.filter(id=shop).first()
        if payload_shop is None:
            return HttpResponseNotFound()

        return render(
            request,
            template_name="payment.html"
        )


class InvoiceView(generic.View):
    @staticmethod
    def post(request: HttpRequest) -> HttpResponse:
        return render(
            request,
            template_name="invoice.html"
        )
