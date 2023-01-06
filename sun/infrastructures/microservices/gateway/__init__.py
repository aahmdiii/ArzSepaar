from datetime import datetime
from typing import List, TypedDict, Literal

from sun.entities import Wallet, TimedTransaction
from sun.infrastructures.networks.rest import Rest
from sun.infrastructures.queue.rabbit import RabbitConnection, RabbitAdapter


class OrderNotFound(Exception):
    pass


class PaymentFilter(TypedDict, total=False):
    limit: int
    offset: int
    coin__code: str
    network__name: str
    due_date__gt: str
    address: str
    expired_at__isnull: str
    completed_at__isnull: str


def _timestamp_to_datetime(timestamp: int) -> str:
    datetime_ = datetime.fromtimestamp(timestamp)
    return str(datetime_)


class GatewayAdapter:
    _coins = {}

    @property
    def coins(self):
        if self._coins:
            return self._coins

        coins = self.get_coins()
        for coin in coins:
            self._coins[coin["code"]] = coin["id"]

        return self._coins

    def __init__(self, api_url: str):
        self.rest = Rest(base_url=api_url)

    def get_coins(self) -> list:
        url = f'_api/coins/?limit=1000'
        resp = self.rest.get(url=url)

        return resp["results"]

    def get_payments(self, filter_: PaymentFilter) -> list:
        url = f'_api/payments/'
        resp = self.rest.get(url=url, query_params=filter_)

        return resp["results"]

    def get_order(self, filter_: PaymentFilter) -> dict:
        orders = self.get_payments(filter_=filter_)
        if not orders:
            raise OrderNotFound(f"not order found with {str(filter_)}")
        return orders.pop()

    def get_active_wallets(
        self,
        *,
        network: str,
    ) -> List[Wallet] | None:
        now = str(datetime.utcnow())

        payments = self.get_payments(
            filter_={
                "limit": 1000000,
                "network__name": network,
                "due_date__gt": now,
                "expired_at__isnull": 'true',
                "completed_at__isnull": 'true',
            },
        )

        wallets = []
        for payment in payments:
            wallet = Wallet()
            wallet.address = payment["address"]
            wallet.private_key = payment["private_key"]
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
        coin_name = transaction["coin"]
        coin_id = self.coins[coin_name]
        block_date = _timestamp_to_datetime(transaction["time"])
        data = {
            "transaction_hash": transaction["hash"],
            "sender": transaction["sender"],
            "receiver": transaction["receiver"],
            "amount": transaction["amount"],
            "coin": coin_id,
            "block_date": block_date,
            "type": 1,
        }
        new_transactions = self.rest.post(
            url=f'_api/{type_}s/',
            data=data,
        )

        return new_transactions

    def create_deposit(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction('deposit', transaction)

    def transfer_or_loan(self, payment_id: str) -> dict:
        return self.rest.post(url=f'_api/payments/{payment_id}/transfer-or-loan/')

    def transfer(self, payment_id: str) -> dict:
        return self.rest.post(url=f'_api/payments/{payment_id}/transfer/')

    def repay(self, payment_id: str) -> dict:
        return self.rest.post(url=f'_api/payments/{payment_id}/repay/')

    def create_transfer(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction('transfer', transaction)

    def create_loan(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction('loan', transaction)

    def create_repay(self, transaction: TimedTransaction) -> dict:
        return self._create_transaction('repay', transaction)

    def validate_withdrawal(
        self,
        *,
        withdrawal_id: str,
        external_reference: str,
        transaction_hash: str
    ) -> dict:
        url = f'_api/withdrawal/{withdrawal_id}/validate/'
        data = {
            "external_reference": external_reference,
            "transaction_hash": transaction_hash,
            "delivered_at": datetime.now().strftime("YYYY-MM-DDThh:mm:00")
        }
        result = self.rest.post(url=url, data=data)
        return result

    def update_expired_orders_and_payments(self) -> None:
        url = f'_api/payments/update-expired-date/'
        self.rest.post(url=url)

        url = f'_api/orders/update-expired-status/'
        self.rest.post(url=url)


class AsyncGatewayAdapter:
    def __init__(self, rabbit_url: str, queue: str):
        rabbit_connection = RabbitConnection(url=rabbit_url)
        self.rabbit = RabbitAdapter(
            connection=rabbit_connection,
            queue=queue,
        )

    @staticmethod
    def _timed_transaction_to_transaction(transaction: TimedTransaction):
        transaction_ = {
            "hash": transaction["hash"],
            "sender": transaction["sender"],
            "receiver": transaction["receiver"],
            "amount": transaction["amount"],
            "coin": transaction["coin"],
            "time": _timestamp_to_datetime(transaction["time"]),
        }

        return transaction_

    def create_deposit_and_transfer_or_loan(self, transaction: TimedTransaction) -> None:
        transaction_ = self._timed_transaction_to_transaction(transaction)
        self.rabbit.publish({
            'function': 'create_deposit_and_transfer_or_loan',
            'payload': transaction_,
        })

    def create_transfer_and_repay(self, transaction: TimedTransaction) -> None:
        transaction_ = self._timed_transaction_to_transaction(transaction)
        self.rabbit.publish({
            'function': 'create_transfer_and_repay',
            'payload': transaction_,
        })

    def create_loan_and_transfer(self, transaction: TimedTransaction) -> None:
        transaction_ = self._timed_transaction_to_transaction(transaction)
        self.rabbit.publish({
            'function': 'create_loan_and_transfer',
            'payload': transaction_,
        })

    def create_repay(self, transaction: TimedTransaction) -> None:
        transaction_ = self._timed_transaction_to_transaction(transaction)
        self.rabbit.publish({
            'function': 'create_repay',
            'payload': transaction_,
        })
