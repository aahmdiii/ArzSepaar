from datetime import datetime


class Block:
    time: datetime
    number: int
    transactions: list


class Wallet:
    private_key: str
    address: str


class Blockchain:
    def get_height(self) -> int:
        ...

    def get_block(self, *, num: int = None) -> Block:
        ...

    def send_tx(self, *, priv_key: str, from_: str, to: str, amount: int, token: str = None) -> str:
        ...

    def gen_wallet(self) -> Wallet:
        ...
