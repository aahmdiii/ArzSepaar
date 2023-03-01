from cachetools import (
    cached,
    TTLCache,
)
from requests.exceptions import ConnectionError

from backend.libs.networks.http import HTTPError
from backend.libs.networks.rest import Rest


class BinanceConnectionError(Exception):
    pass


class BinanceApiAdapter:
    def __init__(self, binance_api_url: str, cache_ttl: int = 600, price_decimals=10):
        self.rest = Rest(base_url=binance_api_url)
        self.price_decimals = price_decimals

        @cached(cache=TTLCache(maxsize=128, ttl=cache_ttl))
        def _get_currency_price(currency: str) -> dict:
            return self.rest.get(url=f"/price/?symbol={currency}USDT")

        self._get_currency_price = _get_currency_price

    def get_currency_price(self, currency: str) -> int:
        if currency == "USDT":
            return 1 * (10 ** self.price_decimals)

        try:
            currency_with_price = self._get_currency_price(currency)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError() from e

        return int(float(currency_with_price['price']) * (10 ** self.price_decimals))

    def post_withdrawal(
        self,
        withdrawal_id: str,
        currency_title: str,
        network_title: str,
        amount: float,
        address: str,
    ) -> dict:
        payload = {
            "coin": currency_title,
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
