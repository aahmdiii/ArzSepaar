from django.contrib import admin

from sun.applications.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Order,
    Shop,
    Transaction,
)


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    pass


@admin.register(Coin)
class CoinAdmin(admin.ModelAdmin):
    pass


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    pass


@admin.register(Network)
class NetworkAdmin(admin.ModelAdmin):
    pass


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    pass
