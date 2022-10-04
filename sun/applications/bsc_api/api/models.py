from sun.interfaces.rest.validators import PydanticValidator


class BlockValidator(PydanticValidator):
    height: int = None


class TransactionValidator(PydanticValidator):
    private_key: str
    from_address: str
    to_address: str
    value: int
    contract: str = None
