from __future__ import annotations

from decimal import Decimal

from django.db.models import (
    ForeignKey,
    TextField,
    RESTRICT,
    DecimalField,
    BooleanField,
)

from backend.adapters.blockchain import AsyncBlockchainAdapter, BlockchainAdapter
from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.models.coin import Coin
from backend.srvs.gateway.gateway.crypto.models.network import Network
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_MAX_DIGITS,
    CRYPTO_DECIMAL_PLACES,
)


class Currency(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    coin: ForeignKey[Coin] = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
    )
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
    )
    fee: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    disable: BooleanField[bool] = BooleanField(default=False, null=False)

    def __str__(self) -> str:
        return self.name

    @property
    def standard_name(self) -> str:
        token_standard = self.network.token_standard

        standard_name = self.coin.code
        if token_standard and self.coin.code != self.network.native_coin.code:
            standard_name += f" ({token_standard})"

        return standard_name

    @property
    def native(self) -> bool:
        return self.network.native_coin == self.coin

    @property
    def async_blockchain_adapter(self) -> AsyncBlockchainAdapter:
        return self.network.async_blockchain_adapter

    @property
    def blockchain_adapter(self) -> BlockchainAdapter:
        return self.network.blockchain_adapter
