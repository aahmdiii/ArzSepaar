import datetime

from pytoniq_core import (
    Address,
)
from ton import (
    TonlibClient,
)
from typing_extensions import (
    Self,
)

from backend.libs.networks.rest import (
    Rest,
)
from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HeightTransaction,
    TimedTransaction,
    Wallet,
)


class TonCoinAdapter(BlockchainAdapterInterface):
    client = None

    def __init__(
        self,
        api_url: str,
    ) -> None:
        self.client = TonlibClient(default_timeout=100000)
        TonlibClient.enable_unaudited_binaries()
        self._rest = Rest(base_url=api_url)

    async def gen_wallet(self: Self) -> Wallet:
        await self.client.init_tonlib()
        account = await self.client.create_wallet()
        seed = await account.export()
        wallet = Wallet()
        wallet.address = (account.address,)
        wallet.private_key = seed
        return wallet

    async def get_height(self: Self) -> int:
        info = self._rest.get(url="liteserver/get_masterchain_info")
        height = info["last"]["seqno"]
        return height

    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        block_data = self._rest.get(
            url=f"blockchain/blocks/%280%2C8000000000000000%2C{height}%29/transactions",
        )
        block = BlockTransaction()
        transactions = []
        for tx in block_data["transactions"]:
            if "in_msg" not in tx or "out_msgs" not in tx:
                continue
            parse_tx = self._parse_tx(tx)
            if len(parse_tx) != 0:
                transactions += parse_tx
        block.transactions = transactions
        block.height = height
        block.time = block_data["transactions"][0]["utime"]
        return block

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
        await self.client.init_tonlib()
        wallet = await self.client.import_wallet(priv_key)
        await wallet.transfer(receiver, amount, allow_send_to_uninited=True)
        receipt = await wallet.get_state()
        return receipt.last_transaction_id.to_json()["hash"]

    async def get_fee(self: Self, token: str = None) -> int:
        return 50000000

    async def get_transactions(self: Self, address: str) -> list[TimedTransaction]:
        account_txs = self._rest.get(url=f"blockchain/accounts/{address}/transactions")
        transactions = []
        for tx in account_txs["transactions"]:
            if "in_msg" not in tx or "out_msgs" not in tx:
                continue
            parse_tx = self._parse_tx(tx)
            if len(parse_tx) != 0:
                transactions += parse_tx
        return transactions

    async def get_transaction(self: Self, tx_hash: str) -> list[TimedTransaction]:
        tx = self._rest.get(url=f"blockchain/transactions/{tx_hash}")
        transactions = []
        if "in_msg" not in tx or "out_msgs" not in tx:
            return []
        parse_tx = self._parse_tx(tx)
        if len(parse_tx) != 0:
            transactions += parse_tx
        return transactions

    async def get_simple_block(self: Self) -> Block:
        info = self._rest.get(url="liteserver/get_masterchain_info")
        height = info["last"]["seqno"]
        time = int(datetime.datetime.now().timestamp())
        return Block(
            height=height,
            time=time,
        )

    async def get_balance(self: Self, address) -> int:
        account_info = self._rest.get(url=f"blockchain/accounts/{address}")
        balance = account_info["balance"]
        return balance

    async def get_energy(self, address: str) -> dict:
        return await super().get_energy(address)

    def _parse_tx(self, tx) -> list[HeightTransaction]:
        transactions = []
        block = list(map(int, tx["block"].replace("(", "").replace(")", "").split(",")))
        for out in tx["out_msgs"]:
            print(out)
            if "destination" not in out:
                continue
            int(tx["utime"])

            raw_source = Address(out["source"]["address"])
            sender = raw_source.to_str(
                is_user_friendly=True,
                is_bounceable=True,
                is_url_safe=True,
            )

            raw_destination = Address(out["destination"]["address"])
            receiver = raw_destination.to_str(
                is_user_friendly=True,
                is_bounceable=True,
                is_url_safe=True,
            )

            transaction: HeightTransaction = {
                "hash": tx["hash"],
                "time": int(tx["utime"]),
                "fee": int(out["fwd_fee"]),
                "amount": int(out["value"]),
                "sender": sender,
                "receiver": receiver,
                "currency": "TON",
                "height": block[2],
                "payment": None,
            }
            transactions.append(transaction)
        return transactions
