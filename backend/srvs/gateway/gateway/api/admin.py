from django.contrib import admin, messages
from django.contrib.admin import DateFieldListFilter
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.db import IntegrityError
from django.db.models import QuerySet
from django.http import HttpResponseRedirect
from django.shortcuts import render
from django.utils.html import format_html

from backend.srvs.gateway.gateway.api.exceptions import (
    DustTransaction,
    InsufficientNativeCurrency,
    InvalidCurrency,
    MultipleDeposit,
)
from backend.srvs.gateway.gateway.api.models import (
    Block,
    Coin,
    Currency,
    Invoice,
    Network,
    Payment,
    ReferralLink,
    Shop,
    ShopTransaction,
    Transaction,
    User,
    UserTransaction,
)


class UserAdmin(BaseUserAdmin):
    _fieldsets = BaseUserAdmin.fieldsets
    _fieldsets[1][1]["fields"] += ("phone",)
    _fieldsets[1][1]["fields"] += ("allowed_ip",)
    _fieldsets[1][1]["fields"] += ("company",)

    fieldsets = _fieldsets


admin.site.register(User, UserAdmin)


@admin.register(ReferralLink)
class ReferralLinkAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "page",
        "visited_count",
        "creator",
        "link",
    )
    list_filter = ("page",)
    search_fields = ("id", "name")
    ordering = ("id",)

    def creator(self, obj):
        return format_html(
            f'<a href="/admin/api/user/{obj.owner.pk}/">'
            f'{obj.owner.username}'
            f'</a>',
        )

    creator.allow_tags = True
    creator.short_description = "Owner"

    def link(self, obj):
        return format_html(
            f'<a href="{obj}">link</a>',
        )

    link.allow_tags = True
    link.short_description = "Link"


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "owner",
        "active",
        "default",
        "webhook_url",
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
    )
    list_filter = ("networks",)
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
        "payment_link",
    )
    list_filter = ("currency", "status")
    search_fields = ("reference",)
    ordering = ("-created_at",)
    actions = [
        "update_status",
    ]

    @admin.action(description="update status")
    def update_status(self, request, queryset: QuerySet):
        _ = request
        del request

        for invoice in queryset:
            invoice.update_status()

    def payment_link(self, obj):
        return format_html(
            f'<a href="/admin/api/payment/{obj.payment.pk}/">'
            f'{obj.payment.pk}'
            f'</a>',
        )

    payment_link.allow_tags = True
    payment_link.short_description = "Payment"


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        "standard_currency",
        "explorer_link",
        "rate",
        "standard_amount",
        "standard_received_amount",
        "standard_fee",
        "standard_commission",
        "standard_outcome_amount",
        "expired_at",
        "due_date",
        "created_at",
        "invoice_link",
        "deposit_link",
        "loan_link",
        "transfer_link",
        "repay_link",
        "fee",
        "real_fee",
    )
    list_filter = ("currency", ("created_at", DateFieldListFilter))
    search_fields = ("id", "address")
    ordering = ("-created_at",)
    actions = [
        "extract_transactions",
        "extract_internal_transactions",
        "transfer_transactions",
        "loan_transactions",
        "repay_transactions",
        "manual_transfer",
    ]

    def deposit_link(self, obj: Payment):
        if not obj.transaction_deposit:
            return "-"

        return format_html(
            f'<a href="/admin/api/transaction/{obj.transaction_deposit.pk}/">'
            f'{obj.transaction_deposit}'
            f'</a>',
        )

    deposit_link.short_description = "Deposit"

    def transfer_link(self, obj: Payment):
        if not obj.transaction_transfer:
            return "-"

        return format_html(
            f'<a href="/admin/api/transaction/{obj.transaction_transfer.pk}/">'
            f'{obj.transaction_transfer}'
            f'</a>',
        )

    transfer_link.short_description = "Transfer"

    def loan_link(self, obj: Payment):
        if not obj.transaction_loan:
            return "-"

        return format_html(
            f'<a href="/admin/api/transaction/{obj.transaction_loan.pk}/">'
            f'{obj.transaction_loan}'
            f'</a>',
        )

    loan_link.short_description = "Loan"

    def repay_link(self, obj: Payment):
        if not obj.transaction_repay:
            return "-"

        return format_html(
            f'<a href="/admin/api/transaction/{obj.transaction_repay.pk}/">'
            f'{obj.transaction_repay}'
            f'</a>',
        )

    repay_link.short_description = "Repay"

    def invoice_link(self, obj):
        return format_html(
            f'<a href="/admin/api/invoice/{obj.invoice.pk}/">'
            f'{obj.invoice}'
            f'</a>',
        )

    invoice_link.short_description = "Invoice"

    def explorer_link(self, obj):
        return format_html(
            f'<a href="{obj.currency.network.explorer_url}/{obj.address}/">'
            f'{obj.address}'
            f'</a>',
        )

    explorer_link.short_description = "Address"

    @admin.action(description="extract transactions")
    def extract_transactions(self, request, queryset: QuerySet):
        for payment in queryset:
            try:
                payment.extract_transactions()
            except (MultipleDeposit, DustTransaction, InvalidCurrency) as e:
                messages.warning(request, str(e))
            except Exception as e:
                messages.error(request, str(e))

    @admin.action(description="extract internal-transactions")
    def extract_internal_transactions(self, request, queryset: QuerySet):
        for payment in queryset:
            try:
                payment.extract_internal_transactions()
            except IntegrityError as e:
                messages.warning(request, str(e))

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

    @admin.action(description="manual transfer")
    def manual_transfer(self, request, queryset):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return

        if "apply" in request.POST:
            payment: Payment = queryset.first()
            transaction = payment.manual_transfer(request.POST["tx_id"])
            if transaction:
                self.message_user(
                    request,
                    "Manual transfer Submitted",
                )
                return HttpResponseRedirect(request.get_full_path())
            else:
                self.message_user(
                    request,
                    "Invalid Transaction id",
                )
                return HttpResponseRedirect(request.get_full_path())

        return render(
            request,
            "admin/manual_transfer.html",
            context={"payment": queryset.first()},
        )


@admin.register(Network)
class NetworkAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "native_coin",
        "loan_amount",
        "token_standard",
    )
    list_filter = ("name",)
    search_fields = ("name",)
    ordering = ("name",)


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        "type",
        "transaction_hash",
        "sender",
        "receiver",
        "amount",
        "currency",
        "block_date",
        "created_at",
        "payment_link",
    )
    list_filter = ("currency", "type")
    search_fields = ("sender", "receiver", "transaction_hash")
    ordering = ("-created_at",)

    def payment_link(self, obj):
        return format_html(
            f'<a href="/admin/api/payment/{obj.payment.pk}/">'
            f'{obj.payment.pk}'
            f'</a>',
        )

    payment_link.allow_tags = True
    payment_link.short_description = "Payment"


@admin.register(Currency)
class CurrencyAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "coin",
        "network",
        "fee",
        "disable",
    )
    list_filter = ("coin", "network", "disable")
    search_fields = ("name",)
    ordering = ("name",)


@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = (
        "height",
        "date",
        "network",
    )
    list_filter = ("network",)
    search_fields = ("height",)
    ordering = ("-date",)


@admin.register(ShopTransaction)
class ShopInternalTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "type",
        "amount",
        "currency",
        "transaction_link",
        "shop",
        "created_at",
        "payment_link",
    )
    list_filter = ("currency", "type")
    search_fields = (
        "shop__name",
        "transaction__sender",
        "transaction__receiver",
        "transaction__transaction_hash",
    )
    ordering = ("-created_at",)

    def payment_link(self, obj):
        return format_html(
            f'<a href="/admin/api/payment/{obj.transaction.payment.pk}/">'
            f'{obj.transaction.payment.pk}'
            f'</a>',
        )

    payment_link.allow_tags = True
    payment_link.short_description = "Payment"

    def transaction_link(self, obj):
        return format_html(
            f'<a href="/admin/api/transaction/{obj.transaction.pk}/">'
            f'{obj.transaction.pk}'
            f'</a>',
        )

    transaction_link.allow_tags = True
    transaction_link.short_description = "transaction"


@admin.register(UserTransaction)
class UserInternalTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "type",
        "amount",
        "level",
        "email",
        "transaction_link",
        "user",
        "created_at",
        "payment_link",
    )
    list_filter = ("type",)
    search_fields = (
        "email",
        "user__email",
        "transaction__sender",
        "transaction__receiver",
        "transaction__transaction_hash",
    )
    ordering = ("-created_at",)

    def payment_link(self, obj):
        return format_html(
            f'<a href="/admin/api/payment/{obj.transaction.payment.pk}/">'
            f'{obj.transaction.payment.pk}'
            f'</a>',
        )

    payment_link.allow_tags = True
    payment_link.short_description = "Payment"

    def transaction_link(self, obj):
        return format_html(
            f'<a href="/admin/api/transaction/{obj.transaction.pk}/">'
            f'{obj.transaction.pk}'
            f'</a>',
        )

    transaction_link.allow_tags = True
    transaction_link.short_description = "transaction"
