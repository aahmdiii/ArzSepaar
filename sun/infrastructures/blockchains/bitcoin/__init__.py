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

from sun.infrastructures.blockchains.bitcoin.exceptions import NowNodesError
from sun.infrastructures.networks.jsonrpc import JsonRpc
from sun.infrastructures.networks.rest import Rest
from sun.entities import BlockchainAdapterInterface, Wallet, Block, HashedTransaction

BASE_URL = "https://btcbook.nownodes.io/api/"
BASE_URL_TESTNET = "https://btcbook-testnet.nownodes.io/api/"
RPC_BASE_URL = "https://btc.nownodes.io/"
RPC_BASE_URL_TESTNET = "https://btc-testnet.nownodes.io/"


class BitcoinRepo(BlockchainAdapterInterface):
    witness_type: Literal["segwit", "p2sh-segwit"] | None
    network: Literal["bitcoin", "testnet"] | None

    def __init__(
        self,
        api_key: str,
        witness_type: Literal["segwit", "p2sh-segwit"] = None,
        network: Literal["bitcoin", "testnet"] = "bitcoin",
    ):
        self.api_key = api_key
        self.witness_type = witness_type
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

    # TODO: not tested
    def send_tx(self, *, priv_key, sender, receiver, amount, token=None) -> str:
        utxos = self._rest_get(f"v2/utxo/{sender}")
        if len(utxos) == 0:
            # TODO: raise a custom error
            raise Exception("empty")

        tx = self._create_tx(
            priv_key, sender, receiver, amount, utxos
        )
        if not tx:
            # TODO: raise a custom error
            raise Exception("empty")

        result = self._rpc.call(
            method="sendrawtransaction",
            params=[
                tx.raw_hex(),
            ],
        )

        if result["error"]:
            # TODO: raise a custom error
            raise Exception(result["error"])

        return result["result"]

    def _rest_get(self, url: str):
        resp = self._rest.get(url=url)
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
    ) -> BitcoinTransaction | None:
        transaction_inputs = []
        ki = HDKey(private_key, network=self.network)
        balance = 0
        ki2 = Key(ki.wif_key())
        for utxo in utxos:
            # If number of confirmations is less than 5
            # it means it doesn't lock yet
            if utxo["confirmations"] < 1:
                continue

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
            return None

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
                "coin": "BTC",
            }
