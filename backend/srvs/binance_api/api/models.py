from typing import (
    Literal,
)

from backend.libs.rest.validators import (
    PydanticValidator,
)


class PriceValidator(PydanticValidator):
    symbol: str = None


class OrderValidator(PydanticValidator):
    origin_coin_code: str
    destination_coin_code: str
    side: Literal["SELL", "BUY"]
    quantity: float
    is_quote: bool = False


class WithdrawValidator(PydanticValidator):
    coin: str
    network: str
    amount: float
    address: str
    withdraw_order_id: str


class WithdrawDetailsValidator(PydanticValidator):
    withdraw_order_id: str


class DepositAddressValidator(PydanticValidator):
    currency: str
    network: str
