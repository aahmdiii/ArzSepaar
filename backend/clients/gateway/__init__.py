from datetime import datetime
from enum import Enum
from typing import TypedDict

import pytz

from backend.libs.networks.rest import Rest
from backend.libs.rabbit import RabbitAdapter
from backend.types import (
    Block,
    HeightTransaction,
    TimedTransaction,
    TransferAssetNetwork,
    WithdrawalTxHash,
)


class InvoiceNotFound(Exception):
    pass


class PaymentFilter(TypedDict, total=False):
    limit: int
    offset: int
    currency__network__native_coin__code: str
    due_date__gt: str
    address: str
    expired_at__isnull: str
    received_amount: int


class GatewayClient:
    _currencies = {}
    _networks = {}

    @property
    def currencies(self):
        if self._currencies:
            return self._currencies

        currencies = self.get_currencies()
        for currency in currencies:
            self._currencies[currency["name"]] = currency["id"]

        return self._currencies

    @property
    def networks(self):
        if self._networks:
            return self._networks

        networks = self.get_networks()
        for network in networks:
            self._networks[network["network_code"]] = network["id"]

        return self._networks

    def __init__(self, api_url: str) -> None:
        self.rest = Rest(base_url=api_url)

    def get_currencies(self) -> list:
        url = "_api/currencies/?limit=1000"
        resp = self.rest.get(url=url)

        return resp["results"]

    def get_networks(self) -> list:
        url = "_api/networks/?limit=1000"
        resp = self.rest.get(url=url)

        return resp["results"]

    class TransactionType(Enum):
        Deposit = 1
        Loan = 2
        Transfer = 3
        Repay = 4
        TRANSFER_TO_BINANCE = 8

    def _create_transaction(
        self,
        type_: TransactionType,
        transaction: HeightTransaction,
    ) -> dict:
        currency_name = transaction["currency"]
        height = transaction.get("height")
        fee = transaction.get("fee")
        currency_id = self.currencies[currency_name]
        block_date = str(datetime.fromtimestamp(transaction["time"]))
        data = {
            "transaction_hash": transaction["hash"],
            "sender": transaction["sender"],
            "receiver": transaction["receiver"],
            "amount": transaction["amount"],
            "currency": currency_id,
            "block_date": block_date,
            "type": type_.value,
            "height": height,
            "fee": fee,
        }
        new_transactions = self.rest.post(
            url="_api/transactions/",
            data=data,
        )

        return new_transactions

    def _create_block(
        self,
        block: Block,
    ) -> dict:
        network_name = block["network"]
        network_id = self.networks[network_name]
        block_date = str(datetime.fromtimestamp(block["time"], pytz.UTC))
        data = {
            "height": block["height"],
            "date": block_date,
            "network": network_id,
        }
        new_block = self.rest.post(
            url="_api/blocks/",
            data=data,
        )

        return new_block

    def create_deposit(self, transaction: HeightTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Deposit, transaction)

    def transfer_or_loan(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/transfer-or-loan/")

    def transfer(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/transfer/")

    def exchange(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/exchange/")

    def repay(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/repay/")

    def create_transfer(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Transfer, transaction)

    def create_loan(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Loan, transaction)

    def create_repay(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Repay, transaction)

    def create_binance_transfer(self, transaction: HeightTransaction) -> dict:
        return self._create_transaction(self.TransactionType.TRANSFER_TO_BINANCE, transaction)

    def update_exchanged(self, payload):
        self.rest.post(
            url=f"_api/payments/{payload['payment_id']}/update-exchanged/",
        )

    def create_block(self, block: Block) -> dict:
        return self._create_block(block)

    def validate_withdrawal(
        self,
        *,
        withdrawal_id: str,
        external_reference: str,
        transaction_hash: str,
    ) -> dict:
        url = f"_api/withdrawal/{withdrawal_id}/validate/"
        data = {
            "external_reference": external_reference,
            "transaction_hash": transaction_hash,
            "delivered_at": datetime.now().strftime("YYYY-MM-DDThh:mm:00"),
        }
        result = self.rest.post(url=url, data=data)
        return result

    def update_expired_payments(self) -> None:
        url = "_api/payments/update-expired-date/"
        self.rest.post(url=url)

    def update_fees(self) -> None:
        self.rest.post(url="_api/currencies/update-fees/")

    def update_prices(self) -> None:
        self.rest.post(url="_api/coins/update-prices/")

    def update_balances(self) -> None:
        self.rest.post(url="_api/networks/update-balances/")

    def transfer_asset(self, *, network_id: str, amount: float) -> None:
        url = f"_api/networks/{network_id}/transfer-asset/"
        data = {"amount": amount}
        self.rest.post(url=url, data=data)

    def update_withdrawal_tx_hash(self, *, withdrawal_id: str, transaction_hash: str):
        url = f"_api/withdrawals/{withdrawal_id}/update-withdrawal-tx-hash/"
        data = {"transaction_hash": transaction_hash}
        self.rest.post(url=url, data=data)

    def binance_withdraw(self, payment_id):
        return self.rest.post(url=f"_api/payments/{payment_id}/binance-withdraw/")


class AsyncGatewayClient:
    def __init__(self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )

    def create_deposit_and_transfer_or_loan(
        self, transaction: HeightTransaction,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "create_deposit_and_transfer_or_loan",
                "payload": transaction,
            },
        )

    def create_transfer_and_repay(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_transfer_and_repay",
                "payload": transaction,
            },
        )

    def create_loan_and_transfer(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_loan_and_transfer",
                "payload": transaction,
            },
        )

    def create_repay(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_repay",
                "payload": transaction,
            },
        )

    def create_binance_transfer_and_and_exchange(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_binance_transfer_and_and_exchange",
                "payload": transaction,
            },
        )

    def create_block(self, block: [Block]) -> None:
        self.rabbit.publish(
            {
                "function": "create_block",
                "payload": block,
            },
        )

    def transfer_asset(self, details: TransferAssetNetwork) -> None:
        self.rabbit.publish(
            {
                "function": "transfer_asset",
                "payload": details,
            },
        )

    def update_withdrawal_tx_hash(self, details: WithdrawalTxHash) -> None:
        self.rabbit.publish(
            {
                "function": "update_withdrawal_tx_hash",
                "payload": details,
            },
        )

    def create_exchange_and_withdraw_from_binance(self, payment_id: str, amount: float) -> None:
        self.rabbit.publish(
            {
                "function": "create_exchange_and_withdraw_from_binance",
                "payload": {
                    "payment_id": payment_id,
                    "amount": amount,
                },
            },
        )
