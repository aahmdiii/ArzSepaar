from datetime import datetime, timedelta
from typing import List, TypedDict, Literal

from backend.libs.networks.rest import Rest
from backend.libs.rabbit import RabbitConnection, RabbitAdapter
from backend.types import Wallet, TimedTransaction


class InvoiceNotFound(Exception):
    pass


class PaymentFilter(TypedDict, total=False):
    limit: int
    offset: int
    currency__network__native_coin__code: str
    due_date__gt: str
    address: str
    expired_at__isnull: str
    completed_at__isnull: str


class GatewayAdapter:
    _currencies = {}

    @property
    def currencies(self):
        if self._currencies:
            return self._currencies

        currencies = self.get_currencies()
        for currency in currencies:
            self._currencies[currency["name"]] = currency["id"]

        return self._currencies

    def __init__(self, api_url: str):
        self.rest = Rest(base_url=api_url)

    def get_currencies(self) -> list:
        url = "_api/currencies/?limit=1000"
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
    ) -> List[Wallet] | None:
        now = str(datetime.utcnow() - timedelta(minutes=15))
        network = network.upper()
        payments = self.get_payments(
            filter_={
                "limit": 1000000,
                "currency__network__native_coin__code": network,
                "due_date__gt": now,
                "expired_at__isnull": "true",
                "completed_at__isnull": "true",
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

    def _create_transaction(
        self,
        type_: Literal[
            "deposit",
            "loan",
            "repay",
            "transfer",
        ],
        transaction: TimedTransaction,
    ) -> dict:
        currency_name = transaction["currency"]
        currency_id = self.currencies[currency_name]
        block_date = str(datetime.fromtimestamp(transaction["time"]))
        data = {
            "transaction_hash": transaction["hash"],
            "sender": transaction["sender"],
            "receiver": transaction["receiver"],
            "amount": transaction["amount"],
            "currency": currency_id,
            "block_date": block_date,
            "type": 1,
        }
        new_transactions = self.rest.post(
            url=f"_api/{type_}s/",
            data=data,
        )

        return new_transactions

    def create_deposit(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction("deposit", transaction)

    def transfer_or_loan(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/transfer-or-loan/")

    def transfer(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/transfer/")

    def repay(self, payment_id: str) -> dict:
        return self.rest.post(url=f"_api/payments/{payment_id}/repay/")

    def create_transfer(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction("transfer", transaction)

    def create_loan(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction("loan", transaction)

    def create_repay(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction("repay", transaction)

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
    def __init__(self, rabbit_url: str, queue: str):
        rabbit_connection = RabbitConnection(url=rabbit_url)
        self.rabbit = RabbitAdapter(
            connection=rabbit_connection,
            queue=queue,
        )

    def create_deposit_and_transfer_or_loan(
        self, transaction: TimedTransaction
    ) -> None:
        self.rabbit.publish(
            {
                "function": "create_deposit_and_transfer_or_loan",
                "payload": transaction,
            }
        )

    def create_transfer_and_repay(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_transfer_and_repay",
                "payload": transaction,
            }
        )

    def create_loan_and_transfer(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_loan_and_transfer",
                "payload": transaction,
            }
        )

    def create_repay(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "create_repay",
                "payload": transaction,
            }
        )
