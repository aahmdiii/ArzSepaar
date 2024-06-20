from backend.libs.rest.validators import (
    PydanticValidator,
)


class BlockValidator(PydanticValidator):
    height: int = None


class TransactionValidator(PydanticValidator):
    private_key: str
    sender: str
    receiver: str
    amount: int
    currency: str = None


class FeeValidator(PydanticValidator):
    token: str = None


class EnergyValidator(PydanticValidator):
    address: str


class BalanceValidator(PydanticValidator):
    address: str
    currency: str


class TransactionQueryValidator(PydanticValidator):
    address: str = None
    tx_hash: str = None


class JettonWalletValidator(PydanticValidator):
    address: str = None


class AdjacentTransaction(PydanticValidator):
    tx_hash: str = None
