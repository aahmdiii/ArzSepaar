from pydantic import BaseModel


class BlockReadModel(BaseModel):
    block_id: int


class AccountBalanceReadModel(BaseModel):
    address: str


class TransactionSendModel(BaseModel):
    private_key: str
    from_address: str
    to_address: str
    value: int
