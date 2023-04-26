from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import uuid4

from django.db import IntegrityError
from django.db.models import (
    ForeignKey,
    RESTRICT,
    TextField,
    DecimalField,
    DateTimeField,
    IntegerChoices,
    SmallIntegerField,
)
from django.shortcuts import get_object_or_404
from django.utils import timezone

from backend.srvs.gateway.gateway.crypto.exceptions import (
    DustTransaction,
    InvalidCurrency,
    MultipleDeposit,
)
from backend.srvs.gateway.gateway.crypto.models import Currency, Payment
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_MAX_DIGITS,
    CRYPTO_DECIMAL_PLACES,
)


class Transaction(BaseAbstractModel):
    class Type(IntegerChoices):
        DEPOSIT: int = 1
        LOAN: int = 2
        TRANSFER: int = 3
        REPAY: int = 4
        MANUAL_TRANSFER: int = 5

    payment: ForeignKey[Payment] = ForeignKey(
        to=Payment,
        on_delete=RESTRICT,
        db_index=True,
        related_name="%(class)ss",
    )
    transaction_hash: TextField[str] = TextField(unique=True)
    sender: TextField[str] = TextField()
    receiver: TextField[str] = TextField()
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    block_date: DateTimeField[datetime] = DateTimeField()
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="%(class)ss",
    )
    type: SmallIntegerField[int] = SmallIntegerField(
        choices=Type.choices,
    )

    def fill_payment(self, **query):
        payment = get_object_or_404(
            Payment,
            **query,
        )
        self.payment = payment

    def save(self, *args, **kwargs):
        if not hasattr(self, "payment"):
            address = None
            if self.type in (self.Type.DEPOSIT, self.Type.LOAN):
                address = self.receiver
            elif self.type in (self.Type.TRANSFER, self.Type.REPAY):
                address = self.sender
            self.fill_payment(address=address)

        if self.type in (self.Type.DEPOSIT, self.Type.MANUAL_TRANSFER):
            payment: Payment = self.payment
            if not payment.enough(self.amount):
                raise DustTransaction()

            if payment.currency != self.currency:
                raise InvalidCurrency()

            if payment.transactions.filter(type=self.Type.DEPOSIT).exists():
                raise MultipleDeposit()

            super().save(*args, **kwargs)

            payment.received_amount += self.amount

            payment.save()
        else:
            super().save(*args, **kwargs)

    @staticmethod
    def mock(payment, transaction_type: int) -> Transaction:
        transaction: Transaction = Transaction()
        transaction.payment = payment

        transaction.created_at = payment.created_at
        transaction.modified_at = payment.modified_at
        transaction.block_date = payment.created_at
        transaction.transaction_hash = str(uuid4())
        transaction.sender = str(uuid4())
        transaction.receiver = payment.address
        transaction.amount = payment.amount
        transaction.currency = payment.currency
        transaction.type = transaction_type

        return transaction

    @staticmethod
    def extract(payment: Payment):
        if payment.method == Payment.Method.MOCK:
            return

        transactions = payment.blockchain_adapter.get_transactions(
            payment.address,
        )

        for tx in transactions:
            native_currency = Currency.objects.get(
                coin=payment.currency.network.native_coin,
            )
            deposit_condition = (
                payment.address == tx["receiver"]
                and payment.currency.name == tx["currency"]
                and payment.enough(int(tx["amount"]))
            )
            transfer_condition = (
                payment.address == tx["sender"] and payment.currency.name == tx["currency"]
            )
            loan_condition = (
                payment.currency.network.bank_wallet == tx["sender"]
                and tx["currency"] == native_currency.name
            )
            repay_condition = (
                payment.currency.network.bank_wallet == tx["receiver"]
                and native_currency.name == tx["currency"]
            )
            if deposit_condition:
                transaction_type = 1
            elif transfer_condition:
                transaction_type = 3
            elif loan_condition:
                transaction_type = 2
            elif repay_condition:
                transaction_type = 4
            else:
                continue

            try:
                block_date = timezone.datetime.fromtimestamp(tx["time"])
                transaction = Transaction(
                    transaction_hash=tx["hash"],
                    sender=tx["sender"],
                    receiver=tx["receiver"],
                    amount=int(tx["amount"]),
                    currency=payment.currency,
                    block_date=block_date,
                    payment=payment,
                    type=transaction_type,
                )

                transaction.save()
            except IntegrityError:
                pass
