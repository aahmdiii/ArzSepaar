from __future__ import annotations
from decimal import Decimal
from datetime import datetime

from django.db.models import (
    ForeignKey,
    RESTRICT,
    TextField,
    DecimalField,
    DateTimeField,
)
from django.shortcuts import get_object_or_404
import backend.srvs.gateway.gateway.crypto.models.payment

from backend.srvs.gateway.gateway.crypto.models import Currency
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_MAX_DIGITS,
    CRYPTO_DECIMAL_PLACES,
)


class TransactionAbstractModel(BaseAbstractModel):
    payment: ForeignKey = ForeignKey(
        to="Payment",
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

    def fill_payment(self, **query):
        payment = get_object_or_404(
            # TODO: remove this after merged transactions
            backend.srvs.gateway.gateway.crypto.models.payment.Payment,
            **query,
        )
        self.payment = payment

    class Meta:
        abstract = True
