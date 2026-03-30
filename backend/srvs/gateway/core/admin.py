from backend.clients.binance import (
    BinanceConnectionError,
)
from backend.libs.htx import (
    HTXConnectionError,
)
from backend.libs.log import (
    log,
)
from django.contrib import (
    admin,
    messages,
)
from django.contrib.admin import (
    DateFieldListFilter,
)
from django.contrib.auth.models import (
    Group,
)
from django.db import (
    IntegrityError,
    transaction as db_transaction,
)
from django.db.models import (
    F,
    Prefetch,
    QuerySet,
)
from django.db.models.signals import (
    post_save,
)
from django.http import (
    HttpRequest,
    HttpResponseRedirect,
)
from django.shortcuts import (
    render,
)
from django.utils.html import (
    format_html,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.exceptions import (
    AlreadyApproved,
    DuplicateInternalTransaction,
    DuplicateTransaction,
    DustTransaction,
    InsufficientNativeCurrency,
    InvalidCurrency,
    InvalidTransactionHash,
    MultipleDeposit,
)
from backend.srvs.gateway.core.models import (
    Block,
    Coin,
    Conversion,
    Currency,
    FiatPayment,
    Hook,
    InternalTransaction,
    Invoice,
    Member,
    Network,
    Payment,
    PreliminaryTransaction,
    ReferralLink,
    Shop,
    ShopCurrency,
    ShopIP,
    ShopToken,
    ShopWallet,
    SupportGroup,
    Transaction,
    TransactionRequest,
    User,
    Wallet,
    Withdrawal,
)
from backend.srvs.gateway.core.settings import (
    TELEGRAM_BOT_URL,
)
from backend.srvs.gateway.core.utils import (
    random_hmac_secret,
)

admin.site.unregister(Group)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = (
        "email",
        "first_name",
        "last_name",
        "date_joined",
        "kyc_approved_at",
        "kyc_disapproved_at",
        "status",
    )

    actions = [
        "get_otp_secret",
        "approve_kyc",
        "disapprove_kyc",
        "get_user_info",
        "get_telegram_register_link",
    ]

    @admin.action(description="get otp secret")
    def get_otp_secret(self: Self, request, queryset: QuerySet):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return

        user: User
        for user in queryset:
            try:
                secret = user.get_otp_secret()
                messages.info(
                    request,
                    f"Secret for user:[{user.email}] is [ {secret} ]",
                )
            except Exception as ex:
                messages.warning(
                    request,
                    f"Error for user:[{user.email}] [{str(ex)}]",
                )

    @admin.action(description="approve user kyc")
    def approve_kyc(self: Self, request, queryset: QuerySet):
        user: User
        for user in queryset:
            user.approve_kyc()

    @admin.action(description="update user kyc")
    def update_kyc(self: Self, request, queryset: QuerySet):
        user: User
        for user in queryset:
            user.update_kyc()

    @admin.action(description="disapprove user kyc")
    def disapprove_kyc(self: Self, request, queryset: QuerySet):
        user: User
        for user in queryset:
            user.disapprove_kyc()

    @admin.action(description="get user info")
    def get_user_info(self: Self, request, queryset: QuerySet):
        user: User
        for user in queryset:
            try:
                user.update_kyc()
            except Exception as ex:
                messages.error(request, f"User: {user.username} - {str(ex)}")

    @admin.action(description="get telegram register link")
    def get_telegram_register_link(self: Self, request, queryset: QuerySet):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return

        user: User
        for user in queryset:
            try:
                messages.info(
                    request,
                    f"Link for user:[{user.email}] is [ {TELEGRAM_BOT_URL}?start={user.id} ]",
                )
            except Exception as ex:
                messages.warning(
                    request,
                    f"Error for user:[{user.email}] [{str(ex)}]",
                )


@admin.register(SupportGroup)
class SupportGroupAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "ips",
    )
    search_fields = ("name", "ips")
    filter_horizontal = ("permissions",)
    ordering = ("id",)


@admin.register(ReferralLink)
class ReferralLinkAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "page",
        "default",
        "visited_count",
        "creator",
        "link",
    )
    list_filter = ("page",)
    search_fields = ("id", "name")
    ordering = ("id",)

    def creator(self: Self, obj):
        if not obj.shop:
            return None
        return format_html(
            f'<a href="/core/shop/{obj.shop.id}/">{obj.shop.name}</a>',
        )

    creator.allow_tags = True
    creator.short_description = "Owner"

    def link(self: Self, obj):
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
        "webhook_url",
        "mock",
        "created_at",
    )
    list_filter = ("active",)
    search_fields = ("name", "owner__email")
    ordering = ("name",)

    actions = [
        "generate_hmac_secret",
        "generate_withdrawal",
    ]

    @admin.action(description="generate hmac secret")
    def generate_hmac_secret(self: Self, request, queryset: QuerySet):
        for shop in queryset:
            shop.hmac_secret = random_hmac_secret()
            shop.save()

    @admin.action(description="generate withdrawal")
    def generate_withdrawal(self: Self, request, queryset: QuerySet):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return None

        shop: Shop = queryset.first()

        if "apply" in request.POST:
            try:
                currency_name = request.POST["currency"]
                currency: Currency = None
                try:
                    currency: Currency = Currency.objects.get(name=currency_name)
                except Currency.DoesNotExist as e:
                    messages.error(request, str(e))

                amount = int(request.POST["amount"])
                amount = amount * 10**currency.coin.decimals

                address = request.POST["address"]

                with db_transaction.atomic():
                    preliminary_transaction = PreliminaryTransaction.objects.create(
                        shop_id=shop.id,
                    )
                    Withdrawal.objects.create(
                        preliminary_transaction=preliminary_transaction,
                        amount=amount,
                        currency=currency,
                        address=address,
                        type=Withdrawal.Type.WITHDRAW,
                    )

                self.message_user(
                    request,
                    "Withdrawal Created",
                )
                return HttpResponseRedirect(request.get_full_path())
            except Exception as e:
                messages.error(request, str(e))

        return render(
            request,
            "admin/create_withdrawal.html",
            context={
                "shop": shop,
                "currencies": Currency.objects.order_by("name").all(),
            },
        )


@admin.register(ShopToken)
class ShopTokenAdmin(admin.ModelAdmin):
    list_display = (
        "shop",
        "user",
        "key",
        "created",
    )
    search_fields = (
        "shop__name",
        "shop__owner__email",
    )
    ordering = ("created",)


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "shop",
        "wallet",
        "payments_tools",
        "transactions",
        "analytics",
        "affiliate_programs",
        "shop_settings",
        "created_at",
    )
    list_filter = (
        "wallet",
        "payments_tools",
        "transactions",
        "analytics",
        "affiliate_programs",
        "shop_settings",
    )
    search_fields = (
        "user__email",
        "shop__name",
        "shop__owner__email",
    )
    ordering = ("created_at",)


@admin.register(ShopCurrency)
class ShopCurrencyAdmin(admin.ModelAdmin):
    list_display = (
        "shop",
        "currency",
        "active",
        "auto_convert",
        "fee_paid_by_user",
        "commission_paid_by_user",
    )
    list_filter = ("active", "auto_convert", "shop")
    search_fields = ("shop__name",)
    ordering = ("shop__name",)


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
        "created_at",
    )
    list_filter = ("currency",)
    search_fields = ("id", "reference")
    ordering = ("-created_at",)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    class HaveATransactionFilter(admin.SimpleListFilter):
        title = "have a transaction"
        parameter_name = "transactions"

        def lookups(self, request, model_admin):
            return (
                ("false", "does not have a transaction"),
                ("true", "have a transaction"),
            )

        def queryset(self, request, queryset):
            if self.value() == "false":
                return queryset.filter(transactions__isnull=True)
            if self.value() == "true":
                return queryset.filter(transactions__isnull=False).distinct()
            return None

    list_display = (
        "reference",
        "currency_name",
        "explorer_link",
        "status",
        "rate",
        "standard_amount",
        "standard_received_amount",
        "standard_outcome_amount",
        "standard_fee",
        "standard_commission",
        "expired_at",
        "due_date",
        "created_at",
        "invoice_link",
        "deposit_link",
        "delegate_link",
        "collect_link",
        "reclaim_link",
        "fee",
    )
    list_filter = (
        "currency",
        ("created_at", DateFieldListFilter),
        HaveATransactionFilter,
        "status",
    )
    raw_id_fields = (
        "preliminary_transaction",
        "moderator",
        "wallet",
        "subscription_customer",
    )
    search_fields = ("id", "wallet__address", "reference")
    ordering = ("-created_at",)
    actions = (
        "extract_transactions",
        "extract_internal_transactions",
        "collect_transactions",
        "delegate_transactions",
        "reclaim_transactions",
        "manual_collect",
        "update_status",
        "trigger_hook",
        "change_currency",
        "troubleshoot_payment_workflow",
    )

    def get_queryset(self: Self, request: HttpRequest) -> QuerySet:
        return (
            Payment.objects.select_related("preliminary_transaction__invoice")
            .annotate_currency()
            .annotate_transactions_list()
            .annotate_standard_amount()
            .annotate_standard_received_amount()
            .annotate_standard_outcome_amount()
            .annotate_standard_fee_and_commission()
            .annotate(
                network_explorer_url=F("currency__network__explorer_url"),
                wallet_address=F("wallet__address"),
            )
        )

    @staticmethod
    def get_txs_by_type(txs: list, types: [Transaction.Type]) -> list:
        filtered_txs = []
        for tx in txs:
            if tx["type"] in types:
                filtered_txs.append(tx)
        return filtered_txs

    @staticmethod
    def currency_name(obj: Payment) -> str:
        return obj.currency_name

    currency_name.short_description = "Standard Currency"

    @staticmethod
    def standard_amount(obj: Payment) -> str:
        return f"{obj.standard_amount_:.10f}"

    standard_amount.short_description = "Standard Amount"

    @staticmethod
    def standard_received_amount(obj: Payment) -> str:
        return f"{obj.standard_received_amount_:.10f}"

    standard_received_amount.short_description = "Standard Received Amount"

    @staticmethod
    def standard_outcome_amount(obj: Payment) -> str:
        return f"{obj.standard_outcome_amount_:.10f}"

    standard_outcome_amount.short_description = "Standard Outcome Amount"

    @staticmethod
    def standard_commission(obj: Payment) -> str:
        return f"{obj.standard_commission_:.10f}"

    standard_commission.short_description = "Standard Commission"

    @staticmethod
    def standard_fee(obj: Payment) -> str:
        return f"{obj.standard_fee_:.10f}"

    standard_fee.short_description = "Standard Fee"

    def deposit_link(self: Self, obj: Payment):
        deposit_txs = self.get_txs_by_type(obj.txs, types=[Transaction.Type.DEPOSIT])
        if not deposit_txs:
            return "-"

        deposit_tx = deposit_txs[0]
        return format_html(
            f'<a href="/core/transaction/{deposit_tx["pk"]}/">'
            f"{deposit_tx['hash']}"
            f"</a>",
        )

    deposit_link.short_description = "Deposit"

    def collect_link(self: Self, obj: Payment):
        collect_txs = self.get_txs_by_type(obj.txs, types=[Transaction.Type.COLLECT])
        if not collect_txs:
            return "-"

        collect_tx = collect_txs[0]
        return format_html(
            f'<a href="/core/transaction/{collect_tx["pk"]}/">'
            f"{collect_tx['hash']}"
            f"</a>",
        )

    collect_link.short_description = "Collect"

    def delegate_link(self: Self, obj: Payment):
        delegate_txs = self.get_txs_by_type(obj.txs, types=[Transaction.Type.DELEGATE])
        if not delegate_txs:
            return "-"

        delegate_tx = delegate_txs[0]
        return format_html(
            f'<a href="/core/transaction/{delegate_tx["pk"]}/">'
            f"{delegate_tx['hash']}"
            f"</a>",
        )

    delegate_link.short_description = "Delegate"

    def reclaim_link(self: Self, obj: Payment):
        reclaim_txs = self.get_txs_by_type(obj.txs, types=[Transaction.Type.RECLAIM])
        if not reclaim_txs:
            return "-"

        reclaim_tx = reclaim_txs[0]
        return format_html(
            f'<a href="/core/transaction/{reclaim_tx["pk"]}/">'
            f"{reclaim_tx['hash']}"
            f"</a>",
        )

    reclaim_link.short_description = "Reclaim"

    def invoice_link(self: Self, obj):
        if obj.preliminary_transaction.invoice:
            return format_html(
                f'<a href="/core/invoice/'
                f'{obj.preliminary_transaction.invoice.pk}/">'
                f"{obj.preliminary_transaction.invoice}"
                f"</a>",
            )
        return None

    invoice_link.short_description = "Invoice"

    def explorer_link(self: Self, obj):
        network_explorer_url = obj.network_explorer_url
        wallet_address = obj.wallet_address
        return format_html(
            f'<a href="{network_explorer_url}'
            f'/{wallet_address}/">'
            f"{wallet_address}"
            f"</a>",
        )

    explorer_link.short_description = "Address"

    @admin.action(description="troubleshoot workflow")
    def troubleshoot_payment_workflow(self: Self, request, queryset: QuerySet):
        for payment in queryset:
            if payment.currency.network.native_coin.code in ("ETH", "TON", "BNB"):
                start_workflow_request = {
                    "id":str(payment.id),
                    "currency":payment.currency.coin.code,
                    "receiver_address":payment.wallet.address,
                }
                _ = payment.currency.network.blockchain_client.troubleshoot_payment(start_workflow_request)

    @admin.action(description="extract transactions")
    def extract_transactions(self: Self, request, queryset: QuerySet):
        for payment in queryset:
            try:
                payment.extract_transactions()
            except (MultipleDeposit, DustTransaction, InvalidCurrency) as e:
                messages.warning(request, str(e))
            except Exception as e:
                messages.error(request, str(e))

    @admin.action(description="extract internal-transactions")
    def extract_internal_transactions(self: Self, request, queryset: QuerySet):
        for payment in queryset:
            try:
                payment.extract_internal_transactions()
            except IntegrityError as e:
                messages.warning(request, str(e))

    @admin.action(description="collect transactions")
    def collect_transactions(self: Self, request, queryset: QuerySet):
        _ = request
        del request
        payment: Payment
        for payment in queryset:
            try:
                payment.collect()
            except InsufficientNativeCurrency:
                pass

    @admin.action(description="delegate transactions")
    def delegate_transactions(self: Self, request, queryset: QuerySet):
        _ = request
        del request
        payment: Payment
        for payment in queryset:
            try:
                payment.delegate()
            except InvalidCurrency:
                pass

    @admin.action(description="reclaim transactions")
    def reclaim_transactions(self: Self, request, queryset: QuerySet):
        _ = request
        del request
        payment: Payment
        for payment in queryset:
            try:
                payment.reclaim()
            except InvalidCurrency:
                pass

    @admin.action(description="manual collect")
    def manual_collect(self: Self, request, queryset):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return None

        payment: Payment = queryset.first()
        if payment.type not in (
            Payment.Type.INVOICE_PAYMENT,
            Payment.Type.PAYMENT,
        ):
            messages.error(request, "Invalid type")
            return None

        if "apply" in request.POST:
            transaction = payment.manual_collect(
                tx_hash=request.POST["tx_id"],
                extra_fee=int(request.POST.get("extra_fee", 0)),
            )
            if transaction:
                self.message_user(
                    request,
                    "Manual collect Submitted",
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
            "admin/manual_collect.html",
            context={"payment": payment},
        )

    @admin.action(description="update status")
    def update_status(self: Self, request, queryset: QuerySet):
        _ = request
        del request

        for payment in queryset:
            payment.save()

    @admin.action(description="trigger hook")
    def trigger_hook(self: Self, request, queryset: QuerySet):
        _ = request
        del request

        for payment in queryset:
            post_save.send(Payment, instance=payment, created=False)

    @admin.action(description="change currency")
    def change_currency(self: Self, request, queryset):
        if queryset.count() > 1:
            messages.error(
                request,
                "You can select just one payment per action",
            )
            return None

        if "apply" in request.POST:
            try:
                for payment in queryset:
                    currency = request.POST["currency"]
                    payment.change_currency(currency_name=currency)
                self.message_user(
                    request,
                    f"currency of payment has been changed to {currency}",
                )
            except Exception as e:
                messages.error(request, str(e))
            else:
                return HttpResponseRedirect(request.get_full_path())

        return render(
            request,
            "admin/change_payment_currency.html",
            context={"payment": queryset.first()},
        )


@admin.register(FiatPayment)
class FiatPaymentAdmin(admin.ModelAdmin):
    class HaveATransactionFilter(admin.SimpleListFilter):
        title = "have a transaction"
        parameter_name = "transactions"

        def lookups(self, request, model_admin):
            return (
                ("false", "does not have a transaction"),
                ("true", "have a transaction"),
            )

        def queryset(self, request, queryset):
            if self.value() == "false":
                return queryset.filter(transactions__isnull=True)
            if self.value() == "true":
                return queryset.filter(transactions__isnull=False).distinct()
            return None

    list_display = (
        "reference",
        "currency_name",
        "destination_currency_name",
        "status",
        "rate",
        "standard_amount",
        "standard_fee",
        "standard_commission",
        "expired_at",
        "due_date",
        "created_at",
        "fee",
    )
    list_filter = (
        "currency",
        "destination_currency",
        ("created_at", DateFieldListFilter),
        HaveATransactionFilter,
        "status",
    )
    raw_id_fields = (
        "preliminary_transaction",
        "moderator",
    )
    search_fields = ("id", "reference")
    ordering = ("-created_at",)
    actions = ("extract_external_status",)

    def get_queryset(self: Self, request: HttpRequest) -> QuerySet:
        return (
            FiatPayment.objects.annotate_currency()
            .annotate_destination_currency()
            .annotate_standard_amount()
            .annotate_standard_fee_and_commission()
            .annotate_preliminary_reference()
        )

    @staticmethod
    def currency_name(obj: Payment) -> str:
        return obj.currency_name

    currency_name.short_description = "Standard Currency"

    @staticmethod
    def destination_currency_name(obj: Payment) -> str:
        return obj.destination_currency_name

    destination_currency_name.short_description = "Standard Destination Currency"

    @staticmethod
    def standard_amount(obj: Payment) -> str:
        return f"{obj.standard_amount_:.10f}"

    standard_amount.short_description = "Standard Amount"

    @staticmethod
    def standard_commission(obj: Payment) -> str:
        return f"{obj.standard_commission_:.10f}"

    standard_commission.short_description = "Standard Commission"

    @staticmethod
    def standard_fee(obj: Payment) -> str:
        return f"{obj.standard_fee_:.10f}"

    standard_fee.short_description = "Standard Fee"

    @admin.action(description="extract external status")
    def extract_external_status(self: Self, request, queryset: QuerySet):
        for payment in queryset:
            try:
                payment.fetch_and_extract_external_status()
            except Exception as e:
                log.error(e)
                messages.error(request, str(e))


@admin.register(Conversion)
class ConversionAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "status",
        "type",
        "standard_amount",
        "currency",
        "converted",
        "converted_amount",
        "htx_withdraw_id",
        "destination_currency",
        "transfer_transaction",
        "fee",
        "approved_at",
    )
    list_filter = ("currency", ("created_at", DateFieldListFilter), "status")
    search_fields = ("id", "reference")
    ordering = ("-created_at",)
    actions = [
        "convert_transactions",
        "binance_withdraw",
        "verify_binance_withdraw",
        "approve_conversion",
        "disapprove_conversion",
        "manual_withdrawal_verify",
    ]

    @admin.action(description="approve conversion")
    def approve_conversion(self: Self, request, queryset):
        networks = []
        for conversion in queryset:
            network_name = conversion.currency.network.name
            if network_name not in networks:
                networks.append(network_name)
            if conversion.type not in (Conversion.Type.MANUAL_CONVERT,):
                messages.error(request, "Invalid type")
                return None

        if len(networks) > 1:
            messages.error(
                request,
                "You can select just one network per action",
            )
            return None

        try:
            for conversion in queryset:
                conversion: Conversion = conversion
                conversion.approve()
            self.message_user(
                request,
                "Conversion Request Submitted",
            )
            return HttpResponseRedirect(request.get_full_path())
        except AlreadyApproved as e:
            messages.warning(request, str(e))
        except BinanceConnectionError:
            messages.error(request, "Binance connection error")
        except Exception as e:
            messages.error(request, str(e))

    @admin.action(description="disapprove conversion")
    def disapprove_conversion(self: Self, request, queryset: QuerySet):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return

        conversion: Conversion = queryset.first()
        if conversion.type == Conversion.Type.CONVERT:
            messages.error(request, "Cannot disapprove auto-convert")
            return

        conversion.disapprove()

    @admin.action(description="convert transactions")
    def convert_transactions(self: Self, request, queryset: QuerySet):
        _ = request
        del request
        for conversion in queryset:
            try:
                conversion.convert()
            except InsufficientNativeCurrency:
                pass

    @admin.action(description="binance withdraw")
    def binance_withdraw(self: Self, request, queryset: QuerySet):
        _ = request
        del request
        for conversion in queryset:
            try:
                conversion.binance_withdraw()
            except InsufficientNativeCurrency:
                pass

    @admin.action(description="verify binance withdraw")
    def verify_binance_withdraw(self: Self, request, queryset: QuerySet):
        _ = request
        del request
        for conversion in queryset:
            try:
                conversion.verify_binance_withdraw()
            except InsufficientNativeCurrency:
                pass

    @admin.action(description="manual withdrawal verify")
    def manual_withdrawal_verify(self: Self, request, queryset):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return None

        conversion: Conversion = queryset.first()

        if not conversion.converted_amount:
            messages.error(request, "Conversion does not converted yet")
            return None

        if "apply" in request.POST:
            transaction = conversion.create_htx_withdraw(
                hash=request.POST["tx_id"],
            )
            if transaction:
                self.message_user(
                    request,
                    "Manual withdrawal verification submitted",
                )
                return HttpResponseRedirect(request.get_full_path())
            else:
                self.message_user(
                    request,
                    "Invalid Transaction hash",
                )
                return HttpResponseRedirect(request.get_full_path())

        return render(
            request,
            "admin/manual_withdrawal_verify.html",
            context={"conversion": conversion},
        )


@admin.register(Withdrawal)
class WithdrawalAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "standard_currency",
        "standard_amount",
        "standard_fee",
        "standard_commission",
        "created_at",
        "transaction_link",
        "status",
    )
    list_filter = ("currency", ("created_at", DateFieldListFilter), "status")
    search_fields = ("id", "address", "reference")
    ordering = ("-created_at",)
    actions = [
        "manual_withdraw",
        "approve_withdraw",
        "sync_approve_withdraw",
        "disapprove_withdraw",
        "refund_withdraw",
        "extract_transaction",
        "extract_internal_transaction",
    ]
    raw_id_fields = ("preliminary_transaction", "moderator")

    def transaction_link(self: Self, obj: Payment):
        if len(obj.transactions.all()) == 0:
            return "-"
        transaction = obj.transactions.first()
        return format_html(
            f'<a href="/core/transaction/{transaction.pk}/">{transaction}</a>',
        )

    transaction_link.short_description = "Transaction"

    @admin.action(description="manual withdraw")
    def manual_withdraw(self: Self, request, queryset):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return None

        withdraw: Withdrawal = queryset.first()
        if withdraw.type != Withdrawal.Type.WITHDRAW:
            messages.error(request, "Invalid type")
            return None

        if "apply" in request.POST:
            transaction = withdraw.manual_withdraw(request.POST["tx_id"])
            if transaction:
                self.message_user(
                    request,
                    "Manual withdraw Submitted",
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
            "admin/manual_withdraw.html",
            context={"withdraw": withdraw},
        )

    @admin.action(description="approve withdraw")
    def approve_withdraw(self: Self, request, queryset):
        for withdraw in queryset:
            if withdraw.type not in (
                Withdrawal.Type.WITHDRAW,
                Withdrawal.Type.AFFILIATE_WITHDRAW,
                Withdrawal.Type.MASS_WITHDRAWAL,
            ):
                messages.error(request, "Invalid type")
                return None

        try:
            for withdraw in queryset:
                withdraw.approve()
            self.message_user(
                request,
                "Withdrawal Successfully Approved",
            )
            return HttpResponseRedirect(request.get_full_path())
        except AlreadyApproved as e:
            messages.warning(request, str(e))
        except Exception as e:
            messages.error(request, str(e))

    @admin.action(description="sync approve withdraw")
    def sync_approve_withdraw(self: Self, request, queryset):
        for withdraw in queryset:
            if withdraw.type not in (
                Withdrawal.Type.WITHDRAW,
                Withdrawal.Type.AFFILIATE_WITHDRAW,
                Withdrawal.Type.MASS_WITHDRAWAL,
            ):
                messages.error(request, "Invalid type")
                return None

        try:
            for withdraw in queryset:
                withdraw.sync_approve()
            self.message_user(
                request,
                "Withdrawal Successfully Approved",
            )
            return HttpResponseRedirect(request.get_full_path())
        except AlreadyApproved as e:
            messages.warning(request, str(e))
        except Exception as e:
            messages.error(request, str(e))

    @admin.action(description="disapprove withdraw")
    def disapprove_withdraw(self: Self, request, queryset: QuerySet):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return

        withdraw: Withdrawal = queryset.first()
        if withdraw.type not in (
            Withdrawal.Type.WITHDRAW,
            Withdrawal.Type.AFFILIATE_WITHDRAW,
            Withdrawal.Type.MASS_WITHDRAWAL,
        ):
            messages.error(request, "Invalid type")
            return

        withdraw.disapprove()

    @admin.action(description="extract transaction")
    def extract_transaction(self: Self, request, queryset: QuerySet):
        for withdrawal in queryset:
            try:
                withdrawal.extract_transaction(is_manual=False)
            except (DuplicateTransaction, InvalidTransactionHash) as e:
                messages.warning(request, str(e))
            except Exception as e:
                messages.error(request, str(e))

    @admin.action(description="extract internal transaction")
    def extract_internal_transaction(self: Self, request, queryset: QuerySet):
        for withdrawal in queryset:
            try:
                withdrawal.extract_internal_transaction()
            except DuplicateInternalTransaction as e:
                messages.warning(request, str(e))
            except Exception as e:
                messages.error(request, str(e))

    @admin.action(description="refund withdraw")
    def refund_withdraw(self: Self, request, queryset: QuerySet):
        for withdrawal in queryset:
            try:
                withdrawal.refund()
            except Exception as e:
                messages.error(request, str(e))


@admin.register(Network)
class NetworkAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "native_coin",
        "delegate_amount",
        "token_standard",
        "standard_balance",
        "wallet_count",
        "unused_wallet_count",
    )
    list_filter = ("name",)
    search_fields = ("name",)
    ordering = ("name",)
    actions = [
        "withdraw_to_bank",
        "generate_wallet",
    ]

    @admin.action(description="withdraw to bank")
    def withdraw_to_bank(self: Self, request, queryset):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return None

        network: Network = queryset.first()

        if "apply" in request.POST:
            try:
                network.buy(
                    amount=float(request.POST["amount"]),
                    hot_wallet_address=request.POST["address"],
                    hot_wallet_pk=request.POST["private_key"],
                    user_id=request.user.id,
                )
                self.message_user(
                    request,
                    f"Withdraw to Bank Request for [{network.name}] Submitted",
                )
                return HttpResponseRedirect(request.get_full_path())
            except Exception as e:
                messages.error(request, str(e))

        return render(
            request,
            "admin/withdraw_to_bank.html",
            context={"network": network},
        )

    @admin.action(description="Generate wallet")
    def generate_wallet(self: Self, request, queryset):
        if queryset.count() > 1:
            messages.error(request, "Please just select one item")
            return None

        network: Network = queryset.first()

        if "apply" in request.POST:
            try:
                network.generate_wallet(int(request.POST["count"]))
                self.message_user(
                    request,
                    f"{request.POST['count']} Wallets generated",
                )
                return HttpResponseRedirect(request.get_full_path())
            except Exception as e:
                messages.error(request, str(e))

        return render(
            request,
            "admin/generate_wallet.html",
            context={"network": network},
        )


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        "transaction_hash",
        "type",
        "sender",
        "receiver",
        "amount",
        "currency",
        "block_date",
        "created_at",
        "transaction_request_link",
        "price",
    )
    list_filter = ("currency", "type")
    search_fields = ("id", "sender", "receiver", "transaction_hash")
    ordering = ("-created_at",)
    actions = [
        "extract_price",
    ]
    raw_id_fields = ("transaction_request",)

    def transaction_request_link(self: Self, obj):
        if hasattr(obj.transaction_request, "payment"):
            return format_html(
                f'<a href="/core/payment/'
                f'{obj.transaction_request.payment.pk}/">'
                f"{obj.transaction_request.payment}"
                f"</a>",
            )
        if hasattr(obj.transaction_request, "withdrawal"):
            return format_html(
                f'<a href="/core/withdrawal/'
                f'{obj.transaction_request.withdrawal.pk}/">'
                f"{obj.transaction_request.withdrawal}"
                f"</a>",
            )
        if hasattr(obj.transaction_request, "conversion"):
            return format_html(
                f'<a href="/core/conversion/'
                f'{obj.transaction_request.conversion.pk}/">'
                f"{obj.transaction_request.conversion}"
                f"</a>",
            )
        return None

    transaction_request_link.allow_tags = True
    transaction_request_link.short_description = "Transaction Request"

    @admin.action(description="Extract price")
    def extract_price(self: Self, request, queryset):
        for transaction in queryset:
            try:
                transaction.extract_price()
            except Exception as e:
                messages.error(request, str(e))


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
    actions = [
        "update_external_conversion_withdrawal_fee",
    ]

    @admin.action(description="update external conversion withdrawal fee")
    def update_external_conversion_withdrawal_fee(self: Self, request, queryset):
        try:
            currency: Currency
            for currency in queryset:
                htx_withdrawal_fee = currency.external_conversion_withdrawal_fee
                if htx_withdrawal_fee:
                    currency.htx_withdrawal_fee = htx_withdrawal_fee
                    currency.save()

            self.message_user(
                request,
                "Conversion withdrawal fee updated",
            )
            return HttpResponseRedirect(request.get_full_path())
        except AlreadyApproved as e:
            messages.warning(request, str(e))
        except HTXConnectionError:
            messages.error(request, "HTX connection error")
        except Exception as e:
            messages.error(request, str(e))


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


@admin.register(InternalTransaction)
class InternalTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "type",
        "amount",
        "currency",
        "shop",
        "created_at",
        "transaction_request_link",
    )
    list_filter = ("currency", "type")
    search_fields = (
        "shop__name",
        "transaction_request__transactions__sender",
        "transaction_request__transactions__receiver",
        "transaction_request__transactions__transaction_hash",
    )
    ordering = ("-created_at",)
    raw_id_fields = ("transaction_request", "shop")

    def get_queryset(self: Self, request: HttpRequest) -> QuerySet[InternalTransaction]:
        return (
            super()
            .get_queryset(request)
            .prefetch_related(
                Prefetch(
                    "transaction_request",
                    TransactionRequest.objects.annotate_type(),
                ),
            )
            .select_related("shop")
            .select_related("currency")
        )

    def transaction_request_link(self: Self, obj):
        if obj.transaction_request:
            return format_html(
                f'<a href="/core/{obj.transaction_request.type.lower()}/'
                f'{obj.transaction_request.pk}/">'
                f"{obj.transaction_request.type.lower()}"
                f"#{obj.transaction_request.reference}"
                f"</a>",
            )
        return None

    transaction_request_link.allow_tags = True
    transaction_request_link.short_description = "Transaction Request"


@admin.register(Hook)
class HookAdmin(admin.ModelAdmin):
    list_display = (
        "shop",
        "created_at",
        "webhook_url",
        "status",
        "payload",
    )
    list_filter = ("status",)
    search_fields = ("webhook_url",)
    ordering = ("-created_at",)


@admin.register(ShopIP)
class ShopIPAdmin(admin.ModelAdmin):
    list_display = (
        "shop",
        "address",
        "status",
    )
    list_filter = ("shop",)
    search_fields = (
        "address",
        "shop__name",
        "shop__owner__email",
    )
    ordering = ("created_at",)

    actions = [
        "approve",
        "disapprove",
    ]

    @admin.action(description="approve")
    def approve(self: Self, request, queryset: QuerySet):
        shop_ip: ShopIP
        for shop_ip in queryset:
            shop_ip.approve()

    @admin.action(description="disapprove")
    def disapprove(self: Self, request, queryset: QuerySet):
        shop_ip: ShopIP
        for shop_ip in queryset:
            shop_ip.disapprove()


@admin.register(ShopWallet)
class ShopWalletAdmin(admin.ModelAdmin):
    list_display = (
        "shop",
        "address",
        "currency",
    )
    list_filter = ("shop",)
    search_fields = (
        "address",
        "shop__name",
        "shop__owner__email",
    )
    ordering = ("created_at",)

    actions = [
        "approve",
        "disapprove",
    ]


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = (
        "network",
        "address",
        "memo",
        "read_at",
    )
    search_fields = ("address", "memo")
    list_filter = ("network", "read_at")
