from typing import Literal

from backend.libs.rest.validators import PydanticValidator


class PriceValidator(PydanticValidator):
    symbol: str = None


class OrderValidator(PydanticValidator):
    origin_coin_code: str
    destination_coin_code: str
    side: Literal["SELL", "BUY"]
    quantity: float


class WithdrawValidator(PydanticValidator):
    currency: str
    network: str
    amount: float
    address: str
    tracking_code: str


class WithdrawDetailsValidator(PydanticValidator):
    tracking_code: str


class DepositAddressValidator(PydanticValidator):
    currency: str
    network: str
