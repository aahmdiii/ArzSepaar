from uuid import uuid4

from django.contrib.auth.models import AbstractUser
from django.db.models import (
    CharField,
    UUIDField,
)


class User(AbstractUser):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )

    phone: CharField = CharField(max_length=15)
