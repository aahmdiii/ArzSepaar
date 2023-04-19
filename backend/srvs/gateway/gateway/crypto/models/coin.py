from __future__ import annotations
from decimal import Decimal
from typing import List

from django.db.models import (
    Manager,
    DecimalField,
    RESTRICT,
    TextField, OneToOneField, Model, SmallIntegerField, ManyToManyField,
)

from backend.adapters.blockchain import AsyncBlockchainAdapter, BlockchainAdapter
from backend.srvs.gateway.gateway.crypto.models import Network
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_MAX_DIGITS,
    CRYPTO_DECIMAL_PLACES,
    RABBIT_URL, PERCENTAGE_MAX_DIGITS, PERCENTAGE_DECIMAL_PLACES, PRICE_MAX_DIGITS, PRICE_DECIMALS,
)


class CoinManager(Manager):
    def get_by_natural_key(self, code: str) -> Model:
        return self.get(code=code)


class Coin(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    code: TextField[str] = TextField(unique=True)
    fluctuate: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    decimals: SmallIntegerField[int] = SmallIntegerField()
    networks: ManyToManyField[List[Network]] = ManyToManyField(
        to=Network,
        related_name="currencies",
        through="Currency",
    )
    price: DecimalField[Decimal] = DecimalField(
        max_digits=PRICE_MAX_DIGITS + PRICE_DECIMALS,
        decimal_places=0,
        default=0,
    )

    objects = CoinManager()

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"

    def natural_key(self) -> tuple:
        return (self.code,)

    @property
    def standard_price(self) -> float:
        return self.price / 10 ** PRICE_DECIMALS
