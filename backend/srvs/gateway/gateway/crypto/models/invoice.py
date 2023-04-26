from __future__ import annotations

from datetime import timedelta
from decimal import Decimal
from random import randint

from django.db.models import (
    RESTRICT,
    Count,
    DateTimeField,
    DecimalField,
    ForeignKey,
    IntegerChoices,
    Manager,
    Min,
    Model,
    SmallIntegerField,
    Sum,
    TextField,
)
from django.utils import timezone

from backend.adapters.hooker import HookerAdapter
from backend.srvs.gateway.gateway.crypto.models import Currency
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.models.shop import Shop
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_DECIMAL_PLACES,
    CRYPTO_MAX_DIGITS,
    HOOKER_QUEUE,
    PERCENTAGE_DECIMAL_PLACES,
    PERCENTAGE_MAX_DIGITS,
    PRICE_DECIMALS,
    RABBIT_URL,
)
from backend.srvs.gateway.gateway.crypto.utils import random_reference

hooker = HookerAdapter(rabbit_url=RABBIT_URL, queue=HOOKER_QUEUE)


class InvoiceManager(Manager):
    def update_expired_statuses(self):
        now = timezone.now()
        ago = now - timedelta(minutes=60)

        invoices = self.get_queryset().filter(
            created_at__lt=ago,
            status=Invoice.Status.NEW,
        )

        for invoice in invoices:
            invoice.status = Invoice.Status.EXPIRED
            invoice.save()

    def get_by_natural_key(self, address: str) -> Model:
        return self.get(address=address)


class Invoice(BaseAbstractModel):
    class Method(IntegerChoices):
        ONLINE: int = 1
        MANUAL: int = 2
        MOCK: int = 3

    class Status(IntegerChoices):
        NEW: int = 1
        PENDING: int = 2
        CONFIRMING: int = 3
        EXPIRED: int = 4
        COMPLETED: int = 5
        REJECTED: int = 6
        REFUNDING: int = 7
        REFUNDED: int = 8
        CANCELED: int = 9
        DELAYED: int = 10
        UNDERPAID: int = 11
        OVERPAID: int = 12
        MULTIPLE: int = 13
        RESOLVED: int = 14

    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="invoices",
        db_index=True,
    )
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    method: SmallIntegerField[int] = SmallIntegerField(
        choices=Method.choices,
    )
    status: SmallIntegerField[int] = SmallIntegerField(
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    commission: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    underpaid_threshold: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    overpaid_threshold: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    description: TextField[str] = TextField(
        max_length=100,
        null=True,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="invoices",
        db_index=True,
    )
    reference: TextField[str] = TextField(
        null=True,
        default=random_reference,
    )

    objects = InvoiceManager()

    def __str__(self) -> str:
        return f"${self.amount} {self.shop.name}"

    def save(self, *args, **kwargs):
        if self._state.adding:
            self.commission = self.shop.commission
            self.underpaid_threshold = self.shop.underpaid_threshold
            self.overpaid_threshold = self.shop.overpaid_threshold

        super().save(*args, **kwargs)

        self.publish()

    @property
    def standard_status(self) -> str:
        status = None
        for choice in self.Status.choices:
            value, name = choice
            if value == self.status:
                status = name.upper()
        return status

    def publish(self):
        if self.method == Invoice.Method.MOCK:
            return
        deposited_at = None
        if self.deposited_at:
            deposited_at = str(self.deposited_at)

        payment_rate = None
        if self.payment_rate:
            payment_rate = float(self.payment_rate)

        hook = {
            "url": self.shop.webhook_url,
            "invoice": {
                "shop_name": self.shop.name,
                "order_id": "",
                "order_description": self.description,
                "order_token": "",
                "invoice_id": str(self.id),
                "invoice_currency": self.currency.name,
                "invoice_amount": self.standard_amount,
                "invoice_reference": self.reference,
                "invoice_status": self.standard_status,
                "payment_address": self.payment_address,
                "payment_currency": self.payment_currency_name,
                "payment_amount": self.payment_standard_amount,
                "payment_received_amount": self.payment_standard_received_amount,
                "payment_outcome_amount": self.payment_standard_outcome_amount,
                "payment_rate": payment_rate,
                "created_at": str(self.created_at),
                "modified_at": str(self.modified_at),
                "deposited_at": deposited_at,
            },
        }

        hooker.publish_hook(hook)

    def update_status(self):
        total_deposit = 0
        deposits = None
        if self.payment.transactions.filter(type=1).exists():
            deposits = self.payment.transactions.filter(type=1)
            total_deposit = deposits.aggregate(Sum("amount"))["amount__sum"] or 0
        if total_deposit > 0:
            first_deposit_date = deposits.aggregate(Min("block_date"))[
                "block_date__min"
            ]
            deposit_count = deposits.aggregate(Count("block_date"))["block_date__count"]

            overpaid = total_deposit > (
                self.payment.amount + (self.payment.amount * self.overpaid_threshold)
            )
            underpaid = total_deposit < (
                self.payment.amount - (self.payment.amount * self.underpaid_threshold)
            )
            delayed = first_deposit_date > self.payment.due_date
            multiple = deposit_count > 1

            if delayed:
                self.status = Invoice.Status.DELAYED
            elif multiple:
                self.status = Invoice.Status.MULTIPLE
            elif underpaid:
                self.status = Invoice.Status.UNDERPAID
            elif overpaid:
                self.status = Invoice.Status.OVERPAID
            else:
                self.status = Invoice.Status.COMPLETED
        elif hasattr(self, "payment") and self.payment.due_date < timezone.now():
            self.status = Invoice.Status.EXPIRED

        self.save()

    @property
    def standard_amount(self) -> float:
        return float(self.amount / (10**self.currency.coin.decimals))

    @property
    def payment(self) -> Payment:
        raise NotImplementedError

    @property
    def payment_address(self) -> str | None:
        if hasattr(self, "payment"):
            return self.payment.address
        return None

    @property
    def payment_currency_name(self) -> str | None:
        if hasattr(self, "payment"):
            return self.payment.currency.name
        return None

    @property
    def payment_standard_amount(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.standard_amount
        return None

    @property
    def payment_standard_received_amount(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.standard_received_amount
        return None

    @property
    def payment_standard_outcome_amount(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.standard_outcome_amount
        return None

    @property
    def payment_fixed_rate(self) -> bool | None:
        if hasattr(self, "payment"):
            return self.payment.fixed_rate
        return None

    @property
    def payment_fee_paid_by_user(self) -> bool | None:
        if hasattr(self, "payment"):
            return self.payment.fee_paid_by_user
        return None

    @property
    def payment_rate(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.rate
        return None

    @property
    def deposit_hash(self) -> str | None:
        if hasattr(self, "payment"):
            return self.payment.deposit_hash
        return None

    @property
    def deposited_at(self) -> DateTimeField | None:
        if hasattr(self, "payment"):
            return self.payment.deposited_at
        return None

    @staticmethod
    def mock(shop: Shop) -> Invoice:
        invoice: Invoice = Invoice()

        invoice.shop = shop
        invoice.method = Invoice.Method.MOCK

        now = timezone.now()
        created_at = now - timedelta(days=randint(1, 15))
        invoice.created_at = created_at
        invoice.modified_at = created_at

        amount = randint(10, 1000)
        amount *= 10**PRICE_DECIMALS
        invoice.amount = Decimal(amount)

        currency = Currency.objects.filter(coin__code="USDT").first()
        invoice.currency = currency

        return invoice
