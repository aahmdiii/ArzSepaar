from abc import (
    ABC,
    abstractmethod,
)
from enum import (
    StrEnum,
    auto,
)
from typing import (
    NotRequired,
)

from typing_extensions import (
    Self,
    TypedDict,
)


class Request(TypedDict):
    function: str
    payload: dict


class BankTransaction(TypedDict):
    receiver: str
    amount: int
    currency: str
    payment: str | None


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
    payment: str | None


class PrivateTransaction(Transaction):
    private_key: str
    payment: str | None


class WithdrawTransaction(PrivateTransaction):
    withdrawal_id: str


class TransactionType(StrEnum):
    DEPOSIT = auto()
    WITHDRAWAL = auto()


class CrystalResponseStatus(StrEnum):
    READY = auto()
    FAILED = auto()
    PENDING = auto()
    UPDATE = auto()
    MISSED = auto()
    NEW = auto()


class CrystalTransaction(TypedDict):
    tx_id: str
    tx_hash: str
    currency_code: str
    native_coin: str
    address: str
    name: str
    direction: TransactionType
    retried_num: NotRequired[int]


class Block(TypedDict):
    time: int
    height: int
    network: str


class ActiveWallet(TypedDict):
    address: int
    currency_name: str
    payment: str


class BlockTransaction:
    time: int
    height: int
    transactions: list[HashedTransaction]

    def __init__(self: Self, *, dict_: dict = None) -> None:
        if dict_:
            self.transactions = dict_["transactions"]
            if "time" in dict_:
                self.time = dict_["time"]
            if "height" in dict_:
                self.height = dict_["height"]

    def __repr__(self: Self):
        return f"<Block {self.height}>"


class Wallet:
    private_key: str
    address: str

    def __repr__(self: Self):
        return f"<Wallet {self.address}>"


class BlockchainAdapterInterface(ABC):
    @abstractmethod
    async def gen_wallet(self: Self) -> Wallet:
        ...

    @abstractmethod
    async def get_height(self: Self) -> int:
        ...

    @abstractmethod
    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        ...

    # TODO: we can use a better type for this method
    @abstractmethod
    async def send_tx(
        self: Self,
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
    async def get_fee(self: Self, token: str = None) -> int:
        ...

    @abstractmethod
    async def get_transactions(
        self: Self,
        address: str,
    ) -> list[TimedTransaction]:
        ...

    @abstractmethod
    async def get_transaction(
        self: Self,
        tx_hash: str,
    ) -> list[TimedTransaction]:
        ...

    @abstractmethod
    async def get_simple_block(self: Self) -> Block:
        ...

    async def get_balance(self: Self, address, currency: str) -> int:
        ...

    async def get_energy(self, address: str) -> dict:
        ...


class Withdrawal(TypedDict):
    coin: str
    network: str
    amount: int
    address: str
    withdraw_order_id: str


class WithdrawalTxHash(TypedDict):
    withdrawal_id: str
    transaction_hash: str


class BinanceOrder(TypedDict):
    user_id: str
    currency_title: str
    amount: int


class BinanceBuyOrder(TypedDict):
    transaction_request_id: str
    origin_coin_code: str
    destination_coin_code: str
    amount: int
    is_quote: bool


class TransferAssetBankDeposit(TypedDict):
    bank_deposit_id: str
    amount: int


class ConfirmTransferAssetBankDeposit(TypedDict):
    bank_deposit_id: str
    binance_withdraw_id: str


class HTXOrderType(StrEnum):
    SELL = "sell-market"
    BUY = "buy-market"
