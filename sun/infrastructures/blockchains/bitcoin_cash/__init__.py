from typing import Literal

from bitcash import Key
from bitcash.network.meta import Unspent
from bitcash.network import NetworkAPI

from sun.entities import BlockchainAdapterInterface, Wallet, Block, HashedTransaction, TimedTransaction
from sun.infrastructures.blockchains.bitcoin_cash.exceptions import (
    NowNodesError,
    BlockNotFoundError,
    NetworkError,
    BlockChainError,
    InsufficientBalanceError,
)
from sun.infrastructures.networks.http import HTTPError
from sun.infrastructures.networks.jsonrpc import JsonRpc
from sun.infrastructures.networks.rest import Rest

BASE_URL = "https://bchbook.nownodes.io/api/"
BASE_URL_TESTNET = "https://bchbook-testnet.nownodes.io/api/"
RPC_BASE_URL = "https://bch.nownodes.io/"
RPC_BASE_URL_TESTNET = "https://bch-testnet.nownodes.io/"


class BitcoinCashRepo(BlockchainAdapterInterface):
    witness_type: Literal["segwit", "p2sh-segwit"] | None
    network: Literal["main", "test"] | None

    def __init__(
            self,
            api_key: str,
            witness_type: Literal["segwit", "p2sh-segwit"] = None,
            network: Literal["main", "test"] = "main",
    ):
        self.api_key = api_key
        self.witness_type = witness_type
        self.network = network

        headers = {
            "api-key": api_key,
        }
        rest_base = BASE_URL
        rpc_base = RPC_BASE_URL
        if network == "test":
            rest_base = BASE_URL_TESTNET
            rpc_base = RPC_BASE_URL_TESTNET
        self._rest = Rest(base_url=rest_base, headers=headers)
        self._rpc = JsonRpc(base_url=rpc_base, headers=headers)

    def gen_wallet(self) -> Wallet:
        key = Key(network=self.network)

        wallet = Wallet()
        wallet.address = key.address
        wallet.private_key = key.to_wif()

        return wallet

    def get_height(self) -> int:
        resp = self._rest_get("")
        return resp["blockbook"]["bestHeight"]

    def get_block(self, height: int = None) -> Block:
        if not height:
            height = self.get_height()

        result = self._rest_get(f"v2/block/{height}")

        _transactions = []
        for transaction in result["txs"]:
            tx = self._parse_transaction(transaction)
            if not tx:
                continue
            _transactions.append(tx)

        block = Block()
        block.height = result["height"]
        block.time = result["time"]
        block.transactions = _transactions

        return block

    def send_tx(self, *, priv_key, sender, receiver, amount, token=None, memo: int = None) -> str:
        utxos = self._rest_get(f"v2/utxo/{sender}")
        if len(utxos) == 0:
            raise InsufficientBalanceError("Zero UTX")

        tx = self._create_tx(
            priv_key, sender, receiver, amount, utxos
        )

        result = self._rpc.call(
            method="sendrawtransaction",
            params=[
                tx,
            ],
        )

        if result["error"]:
            raise BlockChainError(result["error"])

        return result["result"]

    def _rest_get(self, url: str):
        try:
            resp = self._rest.get(url=url)
        except HTTPError as e:
            match e.strerror:
                case '{"error":"Block not found, Block not found"}\n':
                    raise BlockNotFoundError("block not found") from e
                case _:
                    raise NetworkError(f"{e.errno}: {e.strerror}") from e

        if "message" in resp:
            raise NowNodesError(resp["message"])

        return resp

    def _create_tx(
            self,
            private_key: str,
            sender: str,
            receiver: str,
            amount: int,
            utxos: dict,
    ) -> str:
        unspents = []
        ki = Key(wif=private_key, network=self.network)
        balance = 0
        for utxo in utxos:
            balance += int(utxo["value"])
            item = Unspent(
                amount=int(utxo["value"]),
                confirmations=utxo["confirmations"],
                script='',
                txid=utxo["txid"],
                txindex=utxo["vout"]
            )
            unspents.append(item)

        if not unspents:
            raise InsufficientBalanceError(f"No input transaction")

        fee = 9
        if balance != amount:
            transaction = ki.create_transaction(
                outputs=[(receiver, amount / 100000000, 'bch')],
                fee=fee,
                leftover=sender,
                unspents=unspents
            )
        else:
            transaction = ki.create_transaction(
                outputs=[],
                fee=fee,
                leftover=receiver,
                unspents=unspents
            )

        return transaction

    @staticmethod
    def _parse_transaction(transaction: dict) -> HashedTransaction | None:
        hash_ = transaction["txid"]
        vin = transaction["vin"][0]
        if not vin["isAddress"]:
            return

        sender = vin["addresses"][0]
        for vout in transaction["vout"]:
            if not vout["isAddress"]:
                return

            receiver = vout["addresses"][0]
            amount = vout["value"]

            return {
                "hash": hash_,
                "sender": sender,
                "receiver": receiver,
                "amount": amount,
                "coin": "BCH",
            }

    def get_fee(self, token: str = None) -> int:
        return 197 * 9

    def get_transactions(self, address: str) -> list[TimedTransaction]:
        result = self._rest_get(f'v2/utxo/{address}')
        _transactions = []
        for transaction in result:
            tx = self._parse_utxo(transaction, address)
            _transactions.append(tx)
        return _transactions

    def _parse_utxo(self, transaction: dict, receiver: str) -> TimedTransaction | None:
        hash_ = transaction["txid"]
        amount = transaction['value']
        tx_result = self._rest_get(f'v2/tx/{hash_}')
        time = tx_result['blockTime']
        return {
            "hash": hash_,
            "sender": "",
            "receiver": receiver,
            "amount": amount,
            "coin": "BCH",
            "time": time
        }
