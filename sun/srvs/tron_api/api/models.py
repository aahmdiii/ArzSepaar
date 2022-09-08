from pydantic import BaseModel


class BlockReadModel(BaseModel):
    block_number: int | None = None
    block_id: str | None = None


class AccountBalanceReadModel(BaseModel):
    public_key: str


class TransactionSendModel(BaseModel):
    private_key: str
    from_address: str
    to_address: str
    value: int
    contract: str | None = None
