import logging
from asyncio import (
    sleep,
)

from typing_extensions import (
    Self,
)
from xrpl.asyncio.account import (
    get_next_valid_seq_number,
)
from xrpl.asyncio.clients import (
    AsyncJsonRpcClient,
    XRPLRequestFailureException,
)
from xrpl.asyncio.ledger import (
    get_fee,
    get_latest_validated_ledger_sequence,
)
from xrpl.asyncio.transaction import (
    submit_and_wait,
)
from xrpl.asyncio.wallet import (
    generate_faucet_wallet,
)
from xrpl.models import (
    AccountInfo,
    AccountTx,
    Payment,
    Tx,
)
from xrpl.models.requests import (
    Ledger,
)
from xrpl.wallet import (
    Wallet as XRPWallet,
)

from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HeightTransaction,
    TimedTransaction,
    Wallet,
)
from backend.types.exceptions import (
    BlockNotFoundError,
    InsufficientBalanceError,
)


class XRPAdapter(BlockchainAdapterInterface):
    def __init__(self: Self, testnet: bool = False) -> None:
        self.testnet = testnet
        self.asyncRPC = AsyncJsonRpcClient("https://xrpl.ws/")
        if testnet:
            self.asyncRPC = AsyncJsonRpcClient(
                "https://s.altnet.rippletest.net:51234",
            )

    async def gen_wallet(self: Self) -> Wallet:
        k = XRPWallet.create()
        if self.testnet:
            k = await generate_faucet_wallet(self.asyncRPC)
        w = Wallet()
        w.address = k.classic_address
        w.private_key = k.seed
        return w

    async def get_height(self: Self) -> int:
        for _ in range(5):
            try:
                return await get_latest_validated_ledger_sequence(self.asyncRPC)
            except XRPLRequestFailureException as e:
                logging.warning(e)
                await sleep(10)
        return None

    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        if not height:
            height = await self.get_height()
        response = await self.asyncRPC.request(
            Ledger(ledger_index=height - 4, transactions=True, expand=True),
        )
        if not response.result["validated"]:
            raise BlockNotFoundError

        _transactions = []
        for transaction in response.result["ledger"]["transactions"]:
            tx = self._parse_transaction(transaction)
            if not tx:
                continue
            _transactions.append(tx)
        b = BlockTransaction()
        b.transactions = _transactions
        b.height = height
        b.time = response.result["ledger"]["close_time"] + 946684800
        return b

    async def send_tx(
        self: Self,
        *,
        priv_key: str,
        sender: str,
        receiver: str,
        amount: int,
        currency: str = None,
        memo: int = 0,
    ) -> str:
        if not memo:
            memo = 0
        balance = await self.get_balance(address=sender, currency="XRP")
        wallet = XRPWallet(priv_key, 0)
        current_validated_ledger = await get_latest_validated_ledger_sequence(
            self.asyncRPC,
        )
        wallet.sequence = await get_next_valid_seq_number(
            wallet.classic_address,
            self.asyncRPC,
        )
        fee = await get_fee(self.asyncRPC)
        left = 10**7
        if balance < (amount + left + int(fee)):
            amount = amount - (left + int(fee))
        if amount < 0:
            raise InsufficientBalanceError("insufficient balance")
        my_tx_payment = Payment(
            account=wallet.classic_address,
            amount=str(amount),
            destination=receiver,
            destination_tag=memo,
            last_ledger_sequence=current_validated_ledger + 20,
            sequence=wallet.sequence,
            fee=fee,
        )

        # submit the transaction
        tx_response = await submit_and_wait(
            my_tx_payment,
            self.asyncRPC,
            wallet,
        )
        return tx_response.result["hash"]

    def _parse_transaction(self: Self, transaction) -> dict | None:
        if transaction["TransactionType"] != "Payment":
            return None
        hash_ = transaction["hash"]
        sender = transaction["Account"]
        receiver = transaction["Destination"]
        amount = transaction["Amount"]
        if "currency" in amount:
            return None
        return {
            "hash": hash_,
            "sender": sender,
            "receiver": receiver,
            "amount": int(amount),
            "currency": "XRP",
        }

    async def get_fee(self: Self, token: str = None) -> int:
        fee = await get_fee(self.asyncRPC)
        return int(fee) + 10**7

    async def get_transactions(
        self: Self,
        address: str,
    ) -> list[TimedTransaction]:
        response = await self.asyncRPC.request(
            AccountTx(
                account=address,
            ),
        )

        _transactions = []
        for transaction in response.result["transactions"]:
            tx = self._parse_transaction(transaction["tx"])
            if not tx:
                continue
            height_tx = HeightTransaction(
                **tx,
                time=(transaction["tx"]["date"] + 946684800),
                fee=int(transaction["tx"]["Fee"]),
                height=transaction["tx"]["inLedger"],
            )
            _transactions.append(height_tx)
        return _transactions

    async def get_balance(self: Self, address: str, currency: str) -> int:
        acct_info = AccountInfo(
            account=address,
            ledger_index="validated",
            strict=True,
        )
        response = await self.asyncRPC.request(acct_info)
        balance = response.result["account_data"]["Balance"]
        return int(balance)

    async def get_transaction(
        self: Self,
        tx_hash: str,
    ) -> list[HeightTransaction]:
        tx_request = Tx(transaction=tx_hash)
        response = await self.asyncRPC.request(tx_request)
        tx = self._parse_transaction(response.result)
        time = response.result["date"] + 946684800
        height_tx = HeightTransaction(
            **tx,
            time=time,
            height=response.result["inLedger"],
            fee=int(response.result["Fee"]),
        )
        return [height_tx]

    async def get_simple_block(self: Self) -> Block:
        height: int = await self.get_height()
        response = await self.asyncRPC.request(
            Ledger(ledger_index=height - 4, transactions=True, expand=True),
        )
        if not response.result["validated"]:
            raise BlockNotFoundError

        block: Block = Block(
            height=height,
            time=response.result["ledger"]["close_time"] + 946684800,
        )

        return block
