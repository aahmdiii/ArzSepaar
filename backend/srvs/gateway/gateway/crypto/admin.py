from django.contrib import admin

from backend.srvs.gateway.gateway.crypto.models import (
    Currency,
    Network,
    Invoice,
    Shop,
    Deposit,
)


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    pass


@admin.register(Currency)
class CurrencyAdmin(admin.ModelAdmin):
    pass


@admin.register(Invoice)
class OrderAdmin(admin.ModelAdmin):
    pass


@admin.register(Network)
class NetworkAdmin(admin.ModelAdmin):
    pass


@admin.register(Deposit)
class DepositAdmin(admin.ModelAdmin):
    pass
