from enum import Enum
from typing import Literal

from bitcoinlib.keys import HDKey, Key  # type: ignore
from bitcoinlib.services.services import Service  # type: ignore
from bitcoinlib.transactions import (  # type: ignore
    Input,
    Transaction as BitcoinTransaction,
)
from bitcoinlib.values import Value  # type: ignore
from bitcoinlib.wallets import (  # type: ignore
    Wallet as BitcoinWallet,
    wallet_delete,
    wallet_delete_if_exists,
)

from sun.entities import BlockchainAdapterInterface, Wallet, Block, HashedTransaction, TimedTransaction
from sun.infrastructures.blockchains.bitcoin.exceptions import (
    NowNodesError,
    BlockNotFoundError,
    NetworkError,
    BlockChainError,
    InsufficientBalanceError,
)
from sun.infrastructures.networks.http import HTTPError
from sun.infrastructures.networks.jsonrpc import JsonRpc
from sun.infrastructures.networks.rest import Rest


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
    tatum_base_url: str
    network: Literal[
                 "bitcoin",
                 "testnet",
                 "dogecoin",
                 "dogecoin_testnet",
                 "litecoin",
                 "litecoin_testnet",
                 "dash",
                 "dash_testnet"
             ] | None
    symbol: str
    fee: int = None

    def __init__(
            self,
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
                "dash_testnet"
            ],
            base_url: str,
            rpc_base_url: str,
            symbol: str,
            fee: int = None,
            tatum_base_url: str = 'https://api.tatum.io/v3/dogecoin/',
            tatum_api_key: str = ''
    ):
        self.api_key = api_key
        self.witness_type = witness_type
        self.network = network
        self.symbol = symbol
        self.fee = fee
        self.tatum_base_url = tatum_base_url

        headers = {
            "api-key": api_key,
        }
        headers_tatum = {
            "x-api-key": tatum_api_key,
        }
        self._rest = Rest(base_url=base_url, headers=headers)
        self._rest_tatum = Rest(base_url=tatum_base_url, headers=headers_tatum)
        self._rpc = JsonRpc(base_url=rpc_base_url, headers=headers)

    def gen_wallet(self) -> Wallet:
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

    def get_height(self) -> int:
        resp = self._rest_get("")
        return resp["blockbook"]["bestHeight"]

    def get_block(self, height: int = None) -> Block:
        if not height:
            height = self.get_height()

        if self.symbol == 'DOGE':
            result = self._rest_get_tatum(f"block/{height}")
            txs = result["txs"]
        else:
            result = self._rest_get(f"v2/block/{height}")
            txs = result["txs"]

        _transactions = []
        for transaction in txs:
            if self.symbol == 'DOGE':
                tx = self._parse_transaction_tatum(transaction)
                txs = result["txs"]
            else:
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
                tx.raw_hex(),
            ],
        )

        if result["error"]:
            raise BlockChainError(result["error"])

        return result["result"]

    def _rest_get(self, url: str):
        try:
            resp = self._rest.get(url=url)
        except HTTPError as e:
            if 'Block not found' in e.strerror:
                raise BlockNotFoundError("block not found") from e
            else:
                raise NetworkError(f"{e.errno}: {e.strerror}") from e

        if "message" in resp:
            raise NowNodesError(resp["message"])

        return resp

    def _rest_get_tatum(self, url: str):
        try:
            resp = self._rest_tatum.get(url=url)
        except HTTPError as e:
            if 'block.not.found' in e.strerror:
                raise BlockNotFoundError("block not found") from e
            else:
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
    ) -> BitcoinTransaction:
        transaction_inputs = []
        ki = HDKey(private_key, network=self.network)
        balance = 0
        ki2 = Key(ki.wif_key())
        for utxo in utxos:
            balance += int(utxo["value"])
            transaction_input = Input(
                value=int(utxo["value"]),
                prev_txid=utxo["txid"],
                output_n=utxo["vout"],
                keys=ki2.public(),
                network=self.network,
                witness_type=self.witness_type,
            )
            transaction_inputs.append(transaction_input)

        if not transaction_inputs:
            raise InsufficientBalanceError(f"No input transaction")

        fee = self.fee
        if self.fee is None:
            fee = Service(network=self.network).estimatefee(
                len(utxos) + 2, priority="medium"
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

        transaction.sign(ki2.private_byte)
        transaction.verify()

        return transaction

    def _parse_transaction_tatum(self, transaction: dict) -> HashedTransaction | None:
        hash_ = transaction["txid"]
        if len(transaction["vin"]) > 0 and 'txid' not in transaction["vin"][0]:
            return

        sender = ''  # vin["addresses"][0]
        for vout in transaction["vout"]:
            receiver = vout['scriptPubKey']["addresses"][0]
            amount = vout["value"]
            amount = int(amount * 10 ** 8)

            return {
                "hash": hash_,
                "sender": sender,
                "receiver": receiver,
                "amount": amount,
                "coin": self.symbol,
            }

    def _parse_transaction(self, transaction: dict) -> HashedTransaction | None:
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
                "coin": self.symbol,
            }

    def get_fee(self, token: str = None) -> int:
        fee = self.fee
        if self.fee is None:
            fee = Service(network=self.network).estimatefee(
                4, priority="medium"
            )
        return fee

    def get_transactions(self, address: str) -> list[HashedTransaction]:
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
            "coin": self.symbol,
            "time": time,
        }
