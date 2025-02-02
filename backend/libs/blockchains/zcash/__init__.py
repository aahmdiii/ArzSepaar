from typing import (
    Literal,
)

from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HashedTransaction,
    HeightTransaction,
    TimedTransaction,
    Wallet,
)
from backend.types.exceptions import (
    BlockChainError,
    BlockNotFoundError,
    InsufficientBalanceError,
    NetworkError,
    NowNodesError,
)
from py_crypto_hd_wallet import (
    HdWalletBip44Coins,
    HdWalletBipFactory,
    HdWalletBipKeys,
    HdWalletBipWordsNum,
)
from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.jsonrpc import (
    JsonRpc,
)
from backend.libs.networks.rest import (
    Rest,
)

BASE_URL = "https://zecbook.nownodes.io/api/"
BASE_URL_TESTNET = "https://zecbook-testnet.nownodes.io/api/"
RPC_BASE_URL = "https://zec.nownodes.io/"
RPC_BASE_URL_TESTNET = "https://zec-testnet.nownodes.io/"


class ZcashAdapter(BlockchainAdapterInterface):
    network: Literal["zcash", "testnet"] | None

    def __init__(
        self: Self,
        api_key: str,
        network: Literal["zcash", "testnet"] = "zcash",
    ) -> None:
        self.api_key = api_key
        self.network = network

        headers = {
            "api-key": api_key,
        }
        rest_base = BASE_URL
        rpc_base = RPC_BASE_URL
        if network == "testnet":
            rest_base = BASE_URL_TESTNET
            rpc_base = RPC_BASE_URL_TESTNET
        self._rest = Rest(base_url=rest_base, headers=headers)
        self._rpc = JsonRpc(base_url=rpc_base, headers=headers)

    async def gen_wallet(self: Self) -> Wallet:
        hd_wallet_fact = HdWalletBipFactory(HdWalletBip44Coins.ZCASH)
        hd_wallet = hd_wallet_fact.CreateRandom(
            "eth_wallet",
            HdWalletBipWordsNum.WORDS_NUM_24,
        )
        hd_wallet.Generate(addr_num=0)
        keys: HdWalletBipKeys = hd_wallet.m_dict_data["master_key"]

        wallet = Wallet()
        wallet.address = keys.m_dict_data["address"]
        wallet.private_key = keys.m_dict_data["wif_priv"]

        return wallet

    async def get_height(self: Self) -> int:
        resp = self._rest_get("")
        return resp["blockbook"]["bestHeight"]

    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        if not height:
            height = await self.get_height()

        result = self._rpc_get(method="getblock", params=[str(height), 2])

        result = result["result"]

        _transactions = []
        for transaction in result["tx"]:
            txs = self._parse_transaction_rpc(transaction)
            if not txs:
                continue
            _transactions += txs

        block = BlockTransaction()
        block.height = result["height"]
        block.time = result["time"]
        block.transactions = _transactions

        return block

    async def get_balance(self: Self, address: str, currency: str) -> int:
        utxos = self._rest_get(f"v2/utxo/{address}")

        balance = 0
        for utxo in utxos:
            balance += int(utxo["value"])

        return balance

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
        utxos = self._rest_get(f"v2/utxo/{sender}")
        if len(utxos) == 0:
            raise InsufficientBalanceError("Zero UTX")

        tx = self._create_tx(priv_key, sender, receiver, amount, utxos)

        result = self._rpc.call(
            method="sendrawtransaction",
            params=[
                tx,
            ],
        )

        if result["error"]:
            raise BlockChainError(result["error"])

        return result["result"]

    def _rest_get(self: Self, url: str) -> dict:
        try:
            resp = self._rest.get(url=url)
        except HTTPError as e:
            if "height out of range" in e.strerror:
                raise BlockNotFoundError("block not found") from e
            raise NetworkError(f"{e.errno}: {e.strerror}") from e

        if "message" in resp:
            raise NowNodesError(resp["message"])

        return resp

    def _rpc_get(self: Self, method: str, params: list) -> dict:
        try:
            resp = self._rpc.call(
                method=method,
                params=params,
            )
        except HTTPError as e:
            if "height out of range" in e.strerror:
                raise BlockNotFoundError("block not found") from e
            raise NetworkError(f"{e.errno}: {e.strerror}") from e

        if "message" in resp:
            raise NowNodesError(resp["message"])

        return resp

    def _create_tx(
        self: Self,
        private_key: str,
        sender: str,
        receiver: str,
        amount: int,
        utxos: dict,
    ):
        transaction_inputs = []
        balance = 0
        for utxo in utxos:
            balance += int(utxo["value"])
            transaction_input = {
                "txid": utxo["txid"],
                "vout": utxo["vout"],
            }
            transaction_inputs.append(transaction_input)
        if not transaction_inputs:
            raise InsufficientBalanceError("No input transaction")

        change = balance - amount - 1000
        if change > 0:
            change_zec = change / 100000000
            amount_zec = amount / 100000000
            outs = {sender: change_zec, receiver: amount_zec}
        else:
            change_zec = (amount - 1000) / 100000000
            outs = {receiver: change_zec}

        result = self._rpc.call(
            method="createrawtransaction",
            params=[
                transaction_inputs,
                outs,
            ],
        )

        result = self._rpc.call(
            method="signrawtransaction",
            params=[result["result"], None, [private_key], "ALL", None],
        )
        return result["result"]["hex"]

    @staticmethod
    def _parse_transaction_rpc(
        transaction: dict,
    ) -> list[HashedTransaction] | None:
        hash_ = transaction["txid"]
        if len(transaction["vin"]) > 0 and "txid" not in transaction["vin"][0]:
            return None

        sender = "PROTECTED"
        transactions = []
        for vout in transaction["vout"]:
            receiver = vout["scriptPubKey"]["addresses"][0]
            amount = int(vout["value"] * 10**8)

            tx = {
                "hash": hash_,
                "sender": sender,
                "receiver": receiver,
                "amount": amount,
                "currency": "ZEC",
            }
            transactions.append(tx)
        return transactions

    async def get_fee(self: Self, token: str = None) -> int:
        return 1000

    async def get_transactions(
        self: Self,
        address: str,
    ) -> list[HeightTransaction]:
        result = self._rest_get(f"v2/address/{address}")
        _transactions: list[HeightTransaction] = []
        for tx_hash in result["txids"]:
            tx_result = self._rest_get(f"v2/tx/{tx_hash}")
            txs: list[HashedTransaction] = self._parse_transaction_rest(
                tx_result,
            )
            for tx in txs:
                if tx["sender"] == address or tx["receiver"] == address:
                    height_tx = HeightTransaction(
                        **tx,
                        time=tx_result["blockTime"],
                        fee=int(tx_result["fees"]),
                        height=tx_result["blockHeight"],
                    )
                    _transactions.append(height_tx)

        return _transactions

    @staticmethod
    def _parse_transaction_rest(
        transaction: dict,
    ) -> list[HashedTransaction] | None:
        hash_ = transaction["txid"]
        vin = transaction["vin"][0]
        if not vin["isAddress"]:
            return None

        sender = vin["addresses"][0]
        transactions = []
        for vout in transaction["vout"]:
            if not vout["isAddress"]:
                return None

            receiver = vout["addresses"][0]
            amount = vout["value"]

            tx = {
                "hash": hash_,
                "sender": sender,
                "receiver": receiver,
                "amount": amount,
                "currency": "ZEC",
            }
            transactions.append(tx)
        return transactions

    async def get_transaction(
        self: Self,
        tx_hash: str,
    ) -> list[HeightTransaction]:
        tx_result = self._rest_get(f"v2/tx/{tx_hash}")

        height_txs: list[HeightTransaction] = []
        txs: list[HashedTransaction] = self._parse_transaction_rest(tx_result)
        for tx in txs:
            timed_tx: TimedTransaction = dict(tx) | {
                "time": tx_result["blockTime"],
            }
            height_tx: HeightTransaction = dict(timed_tx) | {
                "height": tx_result["blockHeight"],
            }
            height_tx = dict(height_tx) | {"fee": int(tx_result["fees"])}
            height_txs.append(height_tx)
        return height_txs

    async def get_simple_block(self: Self) -> Block:
        height = await self.get_height()

        result = self._rpc_get(method="getblock", params=[str(height), 2])

        result = result["result"]

        block: Block = Block(
            height=result["height"],
            time=result["time"],
        )

        return block
