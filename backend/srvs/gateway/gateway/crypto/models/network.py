from __future__ import annotations

from decimal import Decimal

from django.db.models import (
    RESTRICT,
    DecimalField,
    Manager,
    Model,
    OneToOneField,
    TextField,
)

from backend.adapters.blockchain import AsyncBlockchainAdapter, BlockchainAdapter
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.models.coin import Coin
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_DECIMAL_PLACES,
    CRYPTO_MAX_DIGITS,
    RABBIT_URL,
)


class NetworkManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class Network(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    native_coin: OneToOneField[Coin] = OneToOneField(
        to=Coin,
        on_delete=RESTRICT,
        related_name="native_network",
        null=True,
    )
    hot_wallet: TextField[str] = TextField()
    bank_wallet: TextField[str] = TextField(null=True)
    loan_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
    )
    token_standard: TextField[str] = TextField(
        unique=True,
        max_length=10,
        null=True,
    )
    api: TextField[str] = TextField()
    explorer_url: TextField[str] = TextField(null=True)

    objects = NetworkManager()

    def __str__(self) -> str:
        return self.name

    def natural_key(self) -> tuple:
        return (self.name,)

    @property
    def async_blockchain_adapter(self) -> AsyncBlockchainAdapter:
        return AsyncBlockchainAdapter(
            rabbit_url=RABBIT_URL,
            queue=f"{self.native_coin.code.lower()}-requests",
        )

    @property
    def blockchain_adapter(self) -> BlockchainAdapter:
        return BlockchainAdapter(
            api_url=self.api,
        )
