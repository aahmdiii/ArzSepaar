from cachetools import (
    cached,
    TTLCache,
)

from backend.libs.networks.http import HTTPError
from backend.libs.networks.rest import Rest


class CoinMarketCapError(Exception):
    pass


class CoinMarketCapAdapter:
    def __init__(
        self,
        coin_market_cap_api_url: str,
        coin_market_cap_secret_key: str,
        cache_ttl: int = 7200,
        price_decimals=10
    ):
        self.rest = Rest(
            base_url=coin_market_cap_api_url,
            headers={"X-CMC_PRO_API_KEY": coin_market_cap_secret_key},
        )
        self.price_decimals = price_decimals

        @cached(cache=TTLCache(maxsize=128, ttl=cache_ttl))
        def _get_coin_price(coin: str) -> dict:
            return self.rest.get(
                url=f"/v2/tools/price-conversion",
                query_params={
                    "symbol": coin,
                    "amount": 1,
                    "convert": "USDT",
                },
            )

        self._get_coin_price = _get_coin_price

    def get_coin_price(self, coin: str) -> int:
        if coin == "USDT":
            return 1 * (10 ** self.price_decimals)

        try:
            coin_with_price = self._get_coin_price(coin)
        except HTTPError as e:
            raise CoinMarketCapError(str(e)) from e

        price_ = None
        for data in coin_with_price['data']:
            if data['symbol'] == coin:
                coin_ = data['quote']['USDT']
                price_ = coin_['price']

        if not price_:
            # TODO: raise a custom error
            raise Exception("Price not found")

        return int(price_ * (10 ** self.price_decimals))
