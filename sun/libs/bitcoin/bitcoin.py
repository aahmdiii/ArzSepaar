import json
from decimal import Decimal
from typing import Literal

import requests
from bitcoinlib.keys import HDKey, Key  # type: ignore
from bitcoinlib.services.services import Service  # type: ignore
from bitcoinlib.transactions import Input, Transaction  # type: ignore
from bitcoinlib.values import Value  # type: ignore
from bitcoinlib.wallets import (  # type: ignore
    Wallet,
    wallet_delete,
    wallet_delete_if_exists,
)

BASE_URL = "https://btcbook.nownodes.io"
BASE_URL_TESTNET = "https://btcbook-testnet.nownodes.io"
RPC_BASE_URL = "https://btc.nownodes.io"
RPC_BASE_URL_TESTNET = "https://btc-testnet.nownodes.io"


class Bitcoin:
    api_key: str
    witness_type: Literal["segwit", "p2sh-segwit"] | None
    network: Literal["bitcoin", "testnet"] | None
    _headers: dict

    def __init__(
        self,
        api_key: str,
        witness_type: Literal["segwit", "p2sh-segwit"] = None,
        network: Literal["bitcoin", "testnet"] = None,
    ):
        self.api_key = api_key
        self.witness_type = witness_type
        self.network = network
        self._headers = {
            "api-key": api_key,
            "Content-type": "application/json",
        }

    def _rest(self, res: str) -> dict:
        url = f"{BASE_URL}/api/{res}"
        if self.network == "testnet":
            url = f"{BASE_URL_TESTNET}/api/{res}"

        response = requests.get(url=url, headers=self._headers)
        return response.json()

    def _jsonrpc(self, method: str, params: list = None) -> dict:
        url = RPC_BASE_URL
        if self.network == "testnet":
            url = RPC_BASE_URL_TESTNET

        if params is None:
            params = []

        payload = json.dumps(
            {
                "jsonrpc": "2.0",
                "id": "test2",
                "method": method,
                "params": params,
            }
        )
        resp = requests.post(url, data=payload, headers=self._headers)
        result = resp.json()

        return result

    def get_block(self, block_id: int) -> dict:
        return self._rest(f"v2/block/{block_id}")

    def create_wallet(self) -> dict:
        wallet_delete_if_exists("wallet_1")
        w = Wallet.create(
            name="wallet_1",
            witness_type=self.witness_type,
            network=self.network,
        )
        key = w.get_key()
        wallet_delete("wallet_1")

        return {
            "private_key": key.wif,
            "public_key": key.key_public,
            "address": key.address,
        }

    def send_transaction(
        self,
        private_key: str,
        from_address: str,
        to_address: str,
        value: int,
    ) -> str:
        utxos = self._rest(f"v2/utxo/{from_address}")
        if len(utxos) == 0:
            raise Exception("empty")

        tx = self.create_tx(
            private_key, from_address, to_address, value, utxos
        )
        if not tx:
            raise Exception("empty")

        result = self._jsonrpc(
            method="sendrawtransaction",
            params=[
                tx.raw_hex(),
            ],
        )

        if result["error"]:
            raise Exception(result["error"])

        return result["result"]

    def create_tx(
        self,
        private_key: str,
        from_address: str,
        to_address: str,
        value: int,
        utxos: dict,
    ) -> Transaction | None:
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
        transaction = Transaction(
            inputs=transaction_inputs,
            network=self.network,
            witness_type=self.witness_type,
            verified=True,
        )
        transaction.fee = fee

        change = balance - value - fee
        if change > 0:
            transaction.add_output(change, from_address)
            transaction.add_output(value, to_address)
        else:
            transaction.add_output(value - fee, to_address)

        transaction.sign(ki2.private_byte)
        transaction.verify()

        return transaction

    def get_balance(self, address: str) -> Decimal:
        response = self._rest(f"v2/address/{address}")
        address_info = response
        balance = Value(address_info["balance"] + " sat")
        return balance.value

    def get_height(self) -> int:
        status_response = self._rest("")
        status = status_response
        return status["blockbook"]["bestHeight"]

    def get_latest_block(self) -> dict:
        best_height = self.get_height()
        response = self._rest(f"v2/block/{best_height}")
        return response
