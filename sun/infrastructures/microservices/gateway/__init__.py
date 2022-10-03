from typing import List, TypedDict

from sun.entities import Wallet
from sun.infrastructures.networks.rest import Rest


class OrderFilter(TypedDict, total=False):
    limit: int
    offset: int
    network__name: str


class GatewayAdapter:
    def __init__(self, api_url: str):
        self.rest = Rest(base_url=api_url)

    def get_orders(self, filter_: OrderFilter):
        url = f'_api/orders/'
        resp = self.rest.get(url=url, query_params=filter_)

        return resp["results"]

    def get_active_wallets(self) -> List[Wallet] | None:
        orders = self.get_orders(
            filter_={
                "limit": 1000,
                "network__name": "Tron",
            },
        )

        wallets = []
        for order in orders:
            wallet = Wallet()
            wallet.address = order["address"]
            wallet.private_key = order["private_key"]
            wallets.append(wallet)

        return wallets
