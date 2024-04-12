from typing import Optional

from backend.libs.rest.validators import (
    PydanticValidator,
)
from backend.types import TransactionType


class TransactionValidator(PydanticValidator):
    token_id: int
    tx: str
    direction: TransactionType
    address: str
    currency: str
    name: Optional[str]


class FilterValidator(PydanticValidator):
    tx: str
