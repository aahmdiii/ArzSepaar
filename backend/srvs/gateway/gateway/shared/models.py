from __future__ import annotations
from django.db.models import (
    RESTRICT,
    BigIntegerField,
    BooleanField,
    Count,
    DateTimeField,
    DecimalField,
    F,
    ForeignKey,
    Func,
    IntegerChoices,
    Manager,
    ManyToManyField,
    Min,
    Model,
    OneToOneField,
    Q,
    QuerySet,
    SmallIntegerField,
    Sum,
    TextField,
    URLField,
    UUIDField,
    Value,
)
from datetime import (
    date,
    datetime,
    timedelta,
)
from uuid import uuid4


class BaseAbstractModel(Model):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    created_at: DateTimeField[datetime] = DateTimeField(
        auto_now_add=True,
        db_index=True,
    )
    modified_at: DateTimeField[datetime] = DateTimeField(
        auto_now=True,
        db_index=True,
    )

    class Meta:
        abstract = True
