from __future__ import annotations

from uuid import uuid4

from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db.models import (
    RESTRICT,
    BigIntegerField,
    CharField,
    DateTimeField,
    ForeignKey,
    IntegerChoices,
    Model,
    SmallIntegerField,
    UUIDField,
)


class ReferralLink(Model):
    class PageType(IntegerChoices):
        WEBSITE: int = 1
        REGISTER: int = 2

    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    created_at: DateTimeField = DateTimeField(
        auto_now_add=True,
        db_index=True,
    )
    name: CharField = CharField(max_length=50, null=False, blank=True, default="")
    page: SmallIntegerField[int] = SmallIntegerField(
        choices=PageType.choices,
        default=PageType.REGISTER,
        db_index=True,
    )
    owner: ForeignKey = ForeignKey(
        to="User",
        on_delete=RESTRICT,
        related_name="referral_links",
        db_index=True,
    )

    @property
    def standard_page(self) -> str:
        page = None
        for page_type in self.PageType.choices:
            value, name = page_type
            if value == self.page:
                page = name.upper()
        return page


class User(AbstractUser):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    phone: BigIntegerField = BigIntegerField(
        null=True, validators=[MaxValueValidator(1e16), MinValueValidator(1)],
    )
    allowed_ip: CharField = CharField(max_length=39, null=True)
    company: CharField = CharField(max_length=50, null=False, default="")
    referral_link: ForeignKey[ReferralLink] = ForeignKey(
        to=ReferralLink,
        on_delete=RESTRICT,
        related_name="registered_users",
        db_index=True,
        null=True,
    )

    def save(self, *args, **kwargs) -> None:
        self.username = self.email
        super().save(*args, **kwargs)


class Session(Model):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    created_at: DateTimeField = DateTimeField(
        auto_now_add=True,
        db_index=True,
    )
    user: ForeignKey = ForeignKey(
        to=User, on_delete=RESTRICT, related_name="login_sessions", db_index=True,
    )
    ip_address: CharField = CharField(max_length=39)
    ordering_fields = ["-created_at"]
