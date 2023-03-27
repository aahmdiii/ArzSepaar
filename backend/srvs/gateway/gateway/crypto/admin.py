from django.contrib import admin
from django.contrib.admin import DateFieldListFilter
from django.db.models import QuerySet

from backend.srvs.gateway.gateway.crypto.exceptions import (
    InvalidCurrency,
    InsufficientNativeCurrency,
)
from backend.srvs.gateway.gateway.crypto.models import (
    Coin,
    Network,
    Invoice,
    Shop,
    Deposit,
    Currency,
    Transfer,
    Loan,
    Repay,
    Payment,
)


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "owner",
        "active",
        "default",
        "webhook_url",
        "commission",
        "created_at",
    )
    list_filter = ("active",)
    search_fields = ("name",)
    ordering = ("name",)


@admin.register(Coin)
class CoinAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "code",
        "price",
        "decimals",
        "fluctuate",
        "disable",
    )
    list_filter = ("disable", "networks")
    search_fields = ("name", "code")
    ordering = ("name",)


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "shop",
        "standard_amount",
        "payment_currency_name",
        "payment_standard_received_amount",
        "status",
        "created_at",
    )
    list_filter = ("currency", "status")
    search_fields = ("reference",)
    ordering = ("-created_at",)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        "standard_currency",
        "address",
        "rate",
        "standard_amount",
        "standard_fee",
        "standard_received_amount",
        "standard_outcome_amount",
        "completed_at",
        "expired_at",
        "due_date",
        "created_at",
    )
    list_filter = ("currency", ("created_at", DateFieldListFilter))
    search_fields = ("standard_currency",)
    ordering = ("-created_at",)
    actions = [
        "extract_transactions",
        "transfer_transactions",
        "loan_transactions",
        "repay_transactions",
    ]

    @admin.action(description="extract transactions")
    def extract_transactions(self, request, queryset: QuerySet):
        _ = request
        del request
        for payment in queryset:
            payment.extract_transaction()

    @admin.action(description="transfer transactions")
    def transfer_transactions(self, request, queryset: QuerySet):
        _ = request
        del request
        for payment in queryset:
            try:
                payment.transfer()
            except InsufficientNativeCurrency:
                pass

    @admin.action(description="loan transactions")
    def loan_transactions(self, request, queryset: QuerySet):
        _ = request
        del request
        for payment in queryset:
            try:
                payment.loan()
            except InvalidCurrency:
                pass
                pass

    @admin.action(description="repay transactions")
    def repay_transactions(self, request, queryset: QuerySet):
        _ = request
        del request
        for payment in queryset:
            try:
                payment.repay()
            except InvalidCurrency:
                pass


@admin.register(Network)
class NetworkAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "native_coin",
        "disable",
        "loan_amount",
        "token_standard",
    )
    list_filter = ("name", "disable")
    search_fields = ("name",)
    ordering = ("name",)


class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        "transaction_hash",
        "sender",
        "receiver",
        "amount",
        "currency",
        "block_date",
        "created_at",
    )
    list_filter = ("currency",)
    search_fields = ("sender", "receiver", "transaction_hash")
    ordering = ("-created_at",)


@admin.register(Deposit)
class DepositAdmin(TransactionAdmin):
    pass


@admin.register(Transfer)
class TransferAdmin(TransactionAdmin):
    pass


@admin.register(Loan)
class LoanAdmin(TransactionAdmin):
    pass


@admin.register(Repay)
class RepayAdmin(TransactionAdmin):
    pass


@admin.register(Currency)
class CurrencyAdmin(admin.ModelAdmin):
    list_display = ("name", "coin", "network", "fee")
    list_filter = ("coin", "network")
    search_fields = ("name",)
    ordering = ("name",)
