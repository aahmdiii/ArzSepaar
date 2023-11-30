from enum import Enum
from typing import Literal

from bitcoinlib.keys import HDKey, Key  # type: ignore
from bitcoinlib.services.services import Service  # type: ignore
from bitcoinlib.transactions import (  # type: ignore
    Input,
    Transaction as BitcoinTransaction,
)
from bitcoinlib.wallets import (  # type: ignore
    Wallet as BitcoinWallet,
    wallet_delete,
    wallet_delete_if_exists,
)
from typing_extensions import Self

from backend.libs.log import log
from backend.libs.networks.http import HTTPError
from backend.libs.networks.jsonrpc import JsonRpc
from backend.libs.networks.rest import Rest
from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HashedTransaction,
    HeightTransaction,
    Wallet,
)
from backend.types.exceptions import (
    BlockChainError,
    BlockNotFoundError,
    InsufficientBalanceError,
    NetworkError,
    NowNodesError,
)


class RestProviders(Enum):
    BTC = "https://btcbook.nownodes.io/api/"
    BTC_TEST = "https://btcbook-testnet.nownodes.io/api/"
    DOGE = "https://dogebook.nownodes.io/api/"
    DOGE_TEST = "https://dogebook-testnet.nownodes.io/api/"
    LTC = "https://ltcbook.nownodes.io/api/"
    LTC_TEST = "https://ltcbook-testnet.nownodes.io/api/"
    DASH = "https://dashbook.nownodes.io/api/"
    DASH_TEST = "https://dashbook-testnet.nownodes.io/api/"


class RpcProviders(Enum):
    BTC = "https://btc.nownodes.io/"
    BTC_TEST = "https://btc-testnet.nownodes.io/"
    DOGE = "https://doge.nownodes.io/"
    DOGE_TEST = "https://doge-testnet.nownodes.io/"
    LTC = "https://ltc.nownodes.io/"
    LTC_TEST = "https://ltc-testnet.nownodes.io/"
    DASH = "https://dash.nownodes.io"
    DASH_TEST = "https://dash-testnet.nownodes.io"


class BitcoinAdapter(BlockchainAdapterInterface):
    witness_type: Literal["segwit", "p2sh-segwit", "legacy"] | None
    network: Literal[
                 "bitcoin",
                 "testnet",
                 "dogecoin",
                 "dogecoin_testnet",
                 "litecoin",
                 "litecoin_testnet",
                 "dash",
                 "dash_testnet",
             ] | None
    symbol: str
    fee: int = None

    def __init__(
        self: Self,
        api_key: str,
        witness_type: Literal["segwit", "p2sh-segwit", "legacy"],
        network: Literal[
            "bitcoin",
            "testnet",
            "dogecoin",
            "dogecoin_testnet",
            "litecoin",
            "litecoin_testnet",
            "dash",
            "dash_testnet",
        ],
        base_url: str,
        rpc_base_url: str,
        symbol: str,
        fee: int = None,
    ) -> None:
        self.api_key = api_key
        self.witness_type = witness_type
        self.network = network
        self.symbol = symbol
        self.fee = fee

        headers = {
            "api-key": api_key,
        }
        self._rest = Rest(base_url=base_url, headers=headers)
        self._rpc = JsonRpc(base_url=rpc_base_url, headers=headers)

    async def gen_wallet(self: Self) -> Wallet:
        wallet_delete_if_exists("wallet_1")
        w = BitcoinWallet.create(
            name="wallet_1",
            witness_type=self.witness_type,
            network=self.network,
        )
        key = w.get_key()
        wallet_delete("wallet_1")

        wallet = Wallet()
        wallet.address = key.address
        wallet.private_key = key.wif

        return wallet

    async def get_height(self: Self) -> int:
        blockchain_info = self._rpc_get(method="getblockchaininfo", params=[])
        return blockchain_info["result"]["blocks"]

    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        if not height:
            height = await self.get_height()
        block_hash = self._rpc_get(method="getblockhash", params=[height])

        txs = []
        if self.symbol == "DOGE":
            block_info = self._rpc_get(
                method="getblock",
                params=[block_hash["result"]],
            )
            result = block_info["result"]
            for tx in result["tx"]:
                tx_info = self._rpc_get(method="getrawtransaction", params=[tx])
                tx_obj = BitcoinTransaction.parse(tx_info["result"])
                txs.append(tx_obj)
        else:
            block_info = self._rpc_get(
                method="getblock", params=[block_hash["result"], 2],
            )
            result = block_info["result"]
            for tx in result["tx"]:
                try:
                    tx_obj = BitcoinTransaction.parse(tx["hex"])
                    txs.append(tx_obj)
                except Exception as e:
                    log.error(e)

        _transactions = []
        for transaction in txs:
            txs = self._parse_transaction_rpc(transaction)
            if not txs:
                continue
            _transactions += txs

        block = BlockTransaction()
        block.height = result["height"]
        block.time = result["time"]
        block.transactions = _transactions

        return block

    async def send_tx(
        self: Self,
        *,
        priv_key,
        sender,
        receiver,
        amount,
        currency=None,
        memo: int = None,
    ) -> str:
        utxos = self._rest_get(f"v2/utxo/{sender}")
        if len(utxos) == 0:
            raise InsufficientBalanceError("Zero UTX")

        tx = self._create_tx(priv_key, sender, receiver, amount, utxos)

        result = self._rpc.call(
            method="sendrawtransaction",
            params=[
                tx.raw_hex(),
            ],
        )

        if result["error"]:
            raise BlockChainError(result["error"])

        return result["result"]

    def _rest_get(self: Self, url: str):
        try:
            resp = self._rest.get(url=url)
        except HTTPError as e:
            if "Block not found" in e.strerror:
                raise BlockNotFoundError("block not found") from e
            else:
                raise NetworkError(f"{e.errno}: {e.strerror}") from e

        if "message" in resp:
            raise NowNodesError(resp["message"])

        return resp

    def _rpc_get(self: Self, method: str, params: list):
        try:
            resp = self._rpc.call(
                method=method,
                params=params,
            )
        except HTTPError as e:
            if "height out of range" in e.strerror:
                raise BlockNotFoundError("block not found") from e
            else:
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
    ) -> BitcoinTransaction:
        hd_key = HDKey(private_key, network=self.network)
        key = Key(hd_key.wif_key(), network=self.network)

        balance = 0
        transaction_inputs = []
        for utxo in utxos:
            balance += int(utxo["value"])
            transaction_input = Input(
                value=int(utxo["value"]),
                prev_txid=utxo["txid"],
                output_n=utxo["vout"],
                keys=key.public(),
                network=self.network,
                witness_type=self.witness_type,
            )
            transaction_inputs.append(transaction_input)

        if not transaction_inputs:
            raise InsufficientBalanceError("No input transaction")

        fee = self.fee
        if self.fee is None:
            fee = Service(network=self.network).estimatefee(
                len(utxos) + 2, priority="medium",
            )

        transaction = BitcoinTransaction(
            inputs=transaction_inputs,
            network=self.network,
            witness_type=self.witness_type,
            verified=True,
        )
        transaction.fee = fee

        change = balance - amount - fee
        if change > 0:
            transaction.add_output(change, sender)
            transaction.add_output(amount, receiver)
        else:
            transaction.add_output(amount - fee, receiver)

        transaction.sign(key.private_byte)
        transaction.verify()

        return transaction

    def _parse_transaction_rpc(
        self: Self, transaction: BitcoinTransaction,
    ) -> list[HashedTransaction] | None:
        hash_ = transaction.txid
        if len(transaction.inputs) > 0 and transaction.inputs[0].address == "":
            return None

        sender = transaction.inputs[0].address
        transactions = []
        for vout in transaction.outputs:
            receiver = vout.address
            amount = vout.value

            tx = {
                "hash": hash_,
                "sender": sender,
                "receiver": receiver,
                "amount": amount,
                "currency": self.symbol,
            }
            transactions.append(tx)
        return transactions

    def _parse_transaction(
        self: Self,
        transaction: dict,
    ) -> list[HeightTransaction] | None:
        hash_ = transaction["txid"]
        fee = int(transaction["fees"])
        height = int(transaction["blockHeight"])
        time = int(transaction["blockTime"])

        if len(transaction["vin"]) == 0:
            return None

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
                "currency": self.symbol,
                "fee": fee,
                "height": height,
                "time": time,
            }
            transactions.append(tx)
        return transactions

    async def get_fee(self: Self, token: str = None) -> int:
        fee = self.fee
        if self.fee is None:
            fee = Service(network=self.network).estimatefee(4,
                                                            priority="medium")
        return fee

    async def get_transactions(
        self: Self,
        address: str,
    ) -> list[HeightTransaction]:
        result = self._rest_get(f"v2/address/{address}")
        _transactions: list[HeightTransaction] = []
        if "txids" not in result:
            return _transactions

        for tx_hash in result["txids"]:
            tx_result = self._rest_get(f"v2/tx/{tx_hash}")
            txs: list[HeightTransaction] = self._parse_transaction(tx_result)
            for tx in txs:
                if tx["sender"] == address or tx["receiver"] == address:
                    _transactions.append(tx)

        return _transactions

    async def get_transaction(
        self: Self,
        tx_hash: str,
    ) -> list[HeightTransaction]:
        tx_info = self._rpc_get(
            method="getrawtransaction",
            params=[tx_hash, True],
        )
        tx_info = tx_info["result"]

        block_info = self._rpc_get(
            method="getblock",
            params=[tx_info["blockhash"]],
        )

        tx_obj = BitcoinTransaction.parse(tx_info["hex"])
        fee = 0
        for input_ in tx_obj.inputs:
            input_info = self._rpc_get(
                method="getrawtransaction",
                params=[input_.prev_txid.hex(), True],
            )
            input_info = input_info["result"]
            input_obj = BitcoinTransaction.parse(input_info["hex"])

            fee += input_obj.outputs[input_.output_n_int].value

        for output in tx_obj.outputs:
            fee -= output.value

        txs = self._parse_transaction_rpc(tx_obj)

        results = []
        for tx in txs:
            height_tx = HeightTransaction(
                **tx,
                height=block_info["result"]["height"],
                fee=fee,
            )
            results.append(height_tx)

        return results

    async def get_simple_block(self: Self) -> Block:
        height = await self.get_height()
        block_hash = self._rpc_get(method="getblockhash", params=[height])
        if self.symbol == "DOGE":
            block_info = self._rpc_get(
                method="getblock",
                params=[block_hash["result"]],
            )
            result = block_info["result"]
        else:
            block_info = self._rpc_get(
                method="getblock", params=[block_hash["result"], 2],
            )
            result = block_info["result"]

        block: Block = Block(
            height=result["height"],
            time=result["time"],
        )

        return block
