from sun.interfaces.rest.validators import PydanticValidator


class BlockValidator(PydanticValidator):
    height: int = None


class TransactionValidator(PydanticValidator):
    private_key: str
    sender: str
    receiver: str
    amount: int
    coin: str = None,
    memo: int = None,


class AddressValidator(PydanticValidator):
    address: str
