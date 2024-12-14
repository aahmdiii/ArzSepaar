from backend.libs.rest.validators import (
    PydanticValidator,
)


class GetDepositValidator(PydanticValidator):
    currency: str
    tx_hash: str


class GetBalanceValidator(PydanticValidator):
    account_id: int


class GetCurrencyBalanceValidator(PydanticValidator):
    account_id: int
    currency: str


class GetAddressValidator(PydanticValidator):
    currency: str
    network: str


class GetCurrencyValidator(PydanticValidator):
    currency: str
    network: str


class GetWithdrawalValidator(PydanticValidator):
    client_order_id: str


class CreateWithdrawalValidator(PydanticValidator):
    address: str
    currency: str
    amount: float
    network_token: str
    client_order_id: str


class OrderValidator(PydanticValidator):
    origin_coin: str
    destination_coin: str
    amount: float
    client_order_id: str


class GetOrderValidator(PydanticValidator):
    client_order_id: str
