from typing import TypedDict, List

from typing_extensions import NotRequired


class Transaction(TypedDict):
    hash: str
    sender: str
    receiver: str
    amount: int
    token: NotRequired[str]


class Block:
    time: int
    height: int
    transactions: List[Transaction]

    def __init__(self, *, dict_: dict = None):
        if dict_:
            self.time = dict_["time"]
            self.height = dict_["height"]
            self.transactions = dict_["transactions"]

    def __repr__(self):
        return f"<Block {self.height}>"


class Wallet:
    private_key: str
    address: str

    def __repr__(self):
        return f"<Wallet {self.address}>"


class BlockchainAdapter:
    def gen_wallet(self) -> Wallet:
        ...

    def get_height(self) -> int:
        ...

    def get_block(self, *, height: int = None) -> Block:
        ...

    def send_tx(
        self,
        *,
        priv_key: str,
        sender: str,
        receiver: str,
        amount: int,
        token: str = None,
    ) -> str:
        ...
