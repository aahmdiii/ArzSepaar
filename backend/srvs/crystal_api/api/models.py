from typing import Optional

from backend.libs.rest.validators import (
    PydanticValidator,
)
from backend.types import TransactionType


class TransactionValidator(PydanticValidator):
    tx: str
    direction: TransactionType
    address: str
    currency_code: str
    native_coin: str
    name: Optional[str]


class FilterValidator(PydanticValidator):
    tx: str
