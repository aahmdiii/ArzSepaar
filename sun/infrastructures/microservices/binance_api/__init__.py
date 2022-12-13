from cachetools import (
    cached,
    TTLCache,
)
from requests.exceptions import ConnectionError

from sun.infrastructures.networks.http import HTTPError
from sun.infrastructures.networks.rest import Rest


class BinanceConnectionError(Exception):
    pass


class BinanceApiAdapter:
    def __init__(self, binance_api_url: str, cache_ttl: int = 600, price_decimals=10):
        self.rest = Rest(base_url=binance_api_url)
        self.price_decimals = price_decimals

        @cached(cache=TTLCache(maxsize=128, ttl=cache_ttl))
        def _get_coin_price(coin: str) -> dict:
            return self.rest.get(url=f"/price/?symbol={coin}USDT")

        self._get_coin_price = _get_coin_price

    def get_coin_price(self, coin: str) -> int:
        if coin == "USDT":
            return 1 * (10 ** self.price_decimals)

        try:
            coin_with_price = self._get_coin_price(coin)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError() from e

        return int(float(coin_with_price['price']) * (10 ** self.price_decimals))

    def post_withdrawal(
        self,
        withdrawal_id: str,
        coin_title: str,
        network_title: str,
        amount: float,
        address: str,
    ) -> dict:
        payload = {
            "coin": coin_title,
            "network": network_title,
            "amount": amount,
            "address": address,
            "tracking_code": withdrawal_id,
        }
        try:
            result = self.rest.post(url="/withdraw/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError() from e
        return result

    def get_withdraw_details(
        self,
        withdrawal_id: str,
    ):
        url = f"/withdraw/{withdrawal_id}/"
        try:
            result = self.rest.get(url=url)
            if "txId" not in result:
                raise ValueError("Transaction Not Found")
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError() from e
        return result
