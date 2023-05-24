from uuid import uuid4

from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db.models import (
    RESTRICT,
    BigIntegerField,
    CharField,
    DateTimeField,
    ForeignKey,
    Model,
    UUIDField,
)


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
