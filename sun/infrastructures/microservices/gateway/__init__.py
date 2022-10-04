from datetime import datetime, timedelta
from typing import List, TypedDict

from sun.entities import Wallet
from sun.infrastructures.networks.rest import Rest


class OrderFilter(TypedDict, total=False):
    limit: int
    offset: int
    coin__code: str
    network__name: str
    created_at__gt: str


class GatewayAdapter:
    def __init__(self, api_url: str):
        self.rest = Rest(base_url=api_url)

    def get_orders(self, filter_: OrderFilter):
        url = f'_api/orders/'
        resp = self.rest.get(url=url, query_params=filter_)

        return resp["results"]

    def get_active_wallets(
        self,
        *,
        network: str,
        coin: str,
        ttl: int,
    ) -> List[Wallet] | None:
        # TODO: check timezone
        n_seconds_ago = str(datetime.now() - timedelta(seconds=ttl))

        orders = self.get_orders(
            filter_={
                "limit": 1000,
                "coin__code": coin,
                "network__name": network,
                "created_at__gt": n_seconds_ago,
            },
        )

        wallets = []
        for order in orders:
            wallet = Wallet()
            wallet.address = order["address"]
            wallet.private_key = order["private_key"]
            wallets.append(wallet)

        return wallets
