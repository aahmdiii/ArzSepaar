from django.core.handlers.wsgi import WSGIRequest
from django.db.models import F
from django.db.models.functions import Power
from django.http import (
    HttpResponse,
    HttpResponseBadRequest,
)
from django.shortcuts import render
from rest_framework.request import Request
from rest_framework.response import Response

from sun.applications.gateway.gateway.crypto.models import (
    Network,
    Price,
    Shop,
)
from sun.applications.gateway.gateway.crypto.views import PublicOrderViewSet
from sun.applications.gateway.gateway.payment.forms import OrderForm


def prices_view(request: WSGIRequest) -> HttpResponse:
    if request.method == "GET":
        shop = request.GET.get("shop", default=None)
        if shop is None:
            return HttpResponseBadRequest()

        payload_prices = Price.objects.all()
        payload_shop = Shop.objects.filter(id=shop).first()
        context = {
            "payload_prices": payload_prices,
            "payload_shop": payload_shop,
        }
        return render(request, template_name="payment.html", context=context)
    else:
        return HttpResponseBadRequest()


def networks_view(request: WSGIRequest) -> HttpResponse:
    if request.method == "GET":
        shop = request.GET.get("shop", default=None)
        price = request.GET.get("price", default=None)
        if shop is None or price is None:
            return HttpResponseBadRequest()

        payload_price = Price.objects.filter(id=price).first()
        payload_shop = Shop.objects.filter(id=shop).first()
        payload_networks = Network.objects.prefetch_related("coin").all()
        # payload_networks = Network.objects.annotate()

        # calculate transfer amount
        payload_networks = payload_networks.annotate(
            transfer_amount=(
                float(payload_price.amount)
                / (F("coin__price") / Power(10, "coin__decimals"))
            )
        )

        context = {
            "payload_shop": payload_shop,
            "payload_price": payload_price,
            "payload_networks": payload_networks,
        }
        return render(request, template_name="networks.html", context=context)
    else:
        return HttpResponseBadRequest()


class OrderView(PublicOrderViewSet):
    def generate(self, request: Request) -> Response:
        response = super().generate(request=request)

        form = OrderForm(request.POST)
        if form.is_valid():
            pass
        shop = form.cleaned_data["shop"]
        price = form.cleaned_data["price"]
        network = form.cleaned_data["network"]
        transfer_amount = form.cleaned_data["transfer_amount"]

        payload_price = Price.objects.filter(id=price).first()
        payload_shop = Shop.objects.filter(id=shop).first()
        payload_network = (
            Network.objects.filter(id=network).prefetch_related("coin").first()
        )

        context = {
            "shop": payload_shop,
            "price": payload_price,
            "network": payload_network,
            "transfer_amount": transfer_amount,
            "address": response.data["address"],
            "order": response.data["id"],
        }

        return render(request, template_name="order.html", context=context)
