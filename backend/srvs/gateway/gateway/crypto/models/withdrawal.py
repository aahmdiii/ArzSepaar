from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from django.db.models import (
    RESTRICT,
    BigIntegerField,
    DateTimeField,
    DecimalField,
    ForeignKey,
    IntegerChoices,
    TextField,
)

from backend.srvs.gateway.gateway.crypto.models import Coin, Network, Shop
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_DECIMAL_PLACES,
    CRYPTO_MAX_DIGITS,
)


class Withdrawal(BaseAbstractModel):
    class Status(IntegerChoices):
        PENDING: int = 1
        COMPLETED: int = 2
        FAILED: int = 3

    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    currency: ForeignKey[Coin] = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    fiat_amount: BigIntegerField[int] = BigIntegerField()
    crypto_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    address: TextField[str] = TextField(unique=True, db_index=True)
    delivered_at: DateTimeField[datetime] = DateTimeField(null=True)
    failed_at: DateTimeField[datetime] = DateTimeField(null=True)
    failed_reason: TextField[str] = TextField(null=True)
    status: TextField[str] = TextField(
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    external_reference: TextField[str] = TextField(null=True)
    transaction_hash: TextField[str] = TextField(unique=True, null=True)
    note: TextField[str] = TextField(null=True)
