from datetime import datetime, timedelta
from typing import List, TypedDict

from sun.entities import Wallet, TimedTransaction
from sun.infrastructures.networks.rest import Rest


class OrderNotFound(Exception):
    pass


class OrderFilter(TypedDict, total=False):
    limit: int
    offset: int
    coin__code: str
    network__name: str
    created_at__gt: str
    address: str
    verified_at__isnull: str
    rejected_at__isnull: str


class GatewayAdapter:
    coins = {}

    def __init__(self, api_url: str):
        self.rest = Rest(base_url=api_url)
        coins = self.get_coins()
        for coin in coins:
            self.coins[coin["code"]] = coin["id"]

    def get_coins(self) -> list:
        url = f'_api/coins/'
        resp = self.rest.get(url=url)

        return resp["results"]

    def get_orders(self, filter_: OrderFilter) -> list:
        url = f'_api/orders/'
        resp = self.rest.get(url=url, query_params=filter_)

        return resp["results"]

    def get_order(self, filter_: OrderFilter) -> dict:
        orders = self.get_orders(filter_=filter_)
        if not orders:
            raise OrderNotFound(f"not order found with {str(filter_)}")
        return orders.pop()

    def get_active_wallets(
        self,
        *,
        network: str,
        ttl: int,
    ) -> List[Wallet] | None:
        n_seconds_ago = str(datetime.utcnow() - timedelta(seconds=ttl))

        orders = self.get_orders(
            filter_={
                "limit": 1000,
                "network__name": network,
                "created_at__gt": n_seconds_ago,
                "verified_at__isnull": 'true',
                "rejected_at__isnull": 'true',
            },
        )

        wallets = []
        for order in orders:
            wallet = Wallet()
            wallet.address = order["address"]
            wallet.private_key = order["private_key"]
            wallets.append(wallet)

        return wallets

    def post_transaction(self, transaction: TimedTransaction) -> dict:
        coin_name = transaction["coin"]
        coin_id = self.coins[coin_name]
        url = '_api/transactions/'
        block_date = datetime.fromtimestamp(transaction["time"])
        data = {
            "transaction_hash": transaction["hash"],
            "sender": transaction["sender"],
            "receiver": transaction["receiver"],
            "amount": transaction["amount"],
            "coin": coin_id,
            "block_date": str(block_date),
            "type": 1,
        }
        new_transactions = self.rest.post(
            url=url,
            data=data,
        )

        return new_transactions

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
