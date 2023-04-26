from __future__ import annotations

from django.db.models import (
    RESTRICT,
    ForeignKey,
    Model,
    SmallIntegerField,
)

from backend.srvs.gateway.gateway.crypto.models import Currency, Shop


class Exchange(Model):
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
    )
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
    )
    percentage: SmallIntegerField[int] = SmallIntegerField(default=0)
