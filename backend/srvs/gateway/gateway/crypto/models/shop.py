from __future__ import annotations
from django.db.models import (
    Manager,
    ForeignKey,
    BooleanField,
    DecimalField,
    RESTRICT,
    URLField,
    SmallIntegerField,
    TextField,
)
from decimal import Decimal

from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel

from backend.srvs.gateway.gateway.account.models import User
from backend.srvs.gateway.gateway.crypto.settings import (
    PERCENTAGE_MAX_DIGITS,
    PERCENTAGE_DECIMAL_PLACES,
)


class ShopManager(Manager):
    def get_by_natural_key(self, name: str) -> "Shop":
        return self.get(name=name)


class Shop(BaseAbstractModel):
    name: TextField[str] = TextField()
    owner: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="shops",
        db_index=True,
    )
    active: BooleanField[bool] = BooleanField(default=True)
    default: BooleanField[bool] = BooleanField(default=False)
    webhook_url: URLField[str] = URLField(null=True)
    commission: SmallIntegerField[int] = SmallIntegerField(default=0)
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
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=True)

    objects = ShopManager()

    def __str__(self) -> str:
        return self.name

    def natural_key(self) -> tuple:
        return (self.name,)
