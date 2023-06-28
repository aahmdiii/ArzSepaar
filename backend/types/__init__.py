from abc import ABC, abstractmethod
from typing import TypedDict


class Request(TypedDict):
    function: str
    payload: dict


class BankTransaction(TypedDict):
    receiver: str
    amount: int
    currency: str


class Transaction(BankTransaction):
    sender: str


# TODO: Merge HashedTransaction with TimedTransaction
class HashedTransaction(Transaction):
    hash: str


class TimedTransaction(HashedTransaction):
    time: int


class HeightTransaction(TimedTransaction):
    height: int | None
    fee: int | None


class PrivateTransaction(Transaction):
    private_key: str


class Block(TypedDict):
    time: int
    height: int
    network: str


class ActiveWallet(TypedDict):
    address: int
    currency_name: int


class BlockTransaction:
    time: int
    height: int
    transactions: list[HashedTransaction]

    def __init__(self, *, dict_: dict = None) -> None:
        if dict_:
            self.transactions = dict_["transactions"]
            self.time = dict_["time"]
            self.height = dict_["height"]

    def __repr__(self):
        return f"<Block {self.height}>"


class Wallet:
    private_key: str
    address: str

    def __repr__(self):
        return f"<Wallet {self.address}>"


class BlockchainAdapterInterface(ABC):
    @abstractmethod
    def gen_wallet(self) -> Wallet:
        ...

    @abstractmethod
    def get_height(self) -> int:
        ...

    @abstractmethod
    def get_block(self, height: int = None) -> BlockTransaction:
        ...

    # TODO: we can use a better type for this method
    @abstractmethod
    def send_tx(
        self,
        *,
        priv_key: str,
        sender: str,
        receiver: str,
        amount: int,
        currency: str = None,
        memo: int = None,
    ) -> str:
        ...

    @abstractmethod
    def get_fee(self, token: str = None) -> int:
        ...

    def get_transactions(self, address: str) -> list[TimedTransaction]:
        ...

    def get_transaction(self, tx_hash: str) -> list[TimedTransaction]:
        ...

    def get_simple_block(self) -> Block:
        ...
