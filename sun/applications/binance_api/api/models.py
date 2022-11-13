from typing import Literal

from sun.interfaces.rest.validators import PydanticValidator


class PriceValidator(PydanticValidator):
    symbol: str = None


class OrderValidator(PydanticValidator):
    symbol: str
    side: Literal["SELL", "BUY"]
    quantity: float


class WithdrawValidator(PydanticValidator):
    coin: str
    network: str
    amount: float
    address: str
    tracking_code: str


class WithdrawDetailsValidator(PydanticValidator):
    tracking_code: str


class DepositAddressValidator(PydanticValidator):
    coin: str
    network: str
