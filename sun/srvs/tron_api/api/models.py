from pydantic import BaseModel, Extra


class Validator(BaseModel, extra=Extra.forbid):
    ...


class BlockReadValidator(Validator):
    block_number: int = None


class TransactionCreateValidator(Validator):
    private_key: str
    from_address: str
    to_address: str
    value: int
    contract: str = None
