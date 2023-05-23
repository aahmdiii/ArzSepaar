from datetime import datetime, timedelta
from enum import Enum
from typing import TypedDict

import pytz

from backend.libs.networks.rest import Rest
from backend.libs.rabbit import RabbitAdapter, RabbitConnection
from backend.types import Block, HeightTransaction, TimedTransaction, Wallet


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


class GatewayAdapter:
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

    def get_payments(self, filter_: PaymentFilter) -> list:
        url = "_api/payments/"
        resp = self.rest.get(url=url, query_params=filter_)

        return resp["results"]

    def get_invoice(self, filter_: PaymentFilter) -> dict:
        invoices = self.get_payments(filter_=filter_)
        if not invoices:
            raise InvoiceNotFound(f"not invoice found with {str(filter_)}")
        return invoices.pop()

    def get_active_wallets(
        self,
        *,
        network: str,
    ) -> list[Wallet] | None:
        now = str(datetime.utcnow() - timedelta(minutes=15))
        network = network.upper()
        payments = self.get_payments(
            filter_={
                "limit": 1000000,
                "currency__network__native_coin__code": network,
                "due_date__gt": now,
                "expired_at__isnull": "true",
                "received_amount": 0,
            },
        )

        wallets = []
        for payment in payments:
            wallet = Wallet()
            wallet.address = payment["address"]
            wallet.private_key = payment["private_key"]
            wallet.coin_code = payment["coin_code"]
            wallet.currency_name = payment["currency_name"]
            wallets.append(wallet)

        return wallets

    class TransactionType(Enum):
        Deposit = 1
        Loan = 2
        Transfer = 3
        Repay = 4

    def _create_transaction(
        self,
        type_: TransactionType,
        transaction: HeightTransaction,
    ) -> dict:
        currency_name = transaction["currency"]
        height = transaction.get("height")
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

    def repay(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/repay/")

    def create_transfer(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Transfer, transaction)

    def create_loan(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Loan, transaction)

    def create_repay(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(self.TransactionType.Repay, transaction)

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

    def update_expired_invoices_and_payments(self) -> None:
        url = "_api/payments/update-expired-date/"
        self.rest.post(url=url)

        url = "_api/invoices/update-expired-statuses/"
        self.rest.post(url=url)

    def update_fees(self) -> None:
        self.rest.post(url="_api/currencies/update-fees/")

    def update_prices(self) -> None:
        self.rest.post(url="_api/coins/update-prices/")


class AsyncGatewayAdapter:
    def __init__(self, rabbit_url: str, queue: str) -> None:
        rabbit_connection = RabbitConnection(url=rabbit_url)
        self.rabbit = RabbitAdapter(
            connection=rabbit_connection,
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

    def create_block(self, block: [Block]) -> None:
        self.rabbit.publish(
            {
                "function": "create_block",
                "payload": block,
            },
        )
