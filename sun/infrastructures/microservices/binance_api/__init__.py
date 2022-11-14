from datetime import datetime, timedelta
from functools import lru_cache, wraps

from sun.infrastructures.networks.http import HTTPError
from sun.infrastructures.networks.rest import Rest


def timed_lru_cache(seconds: int, maxsize: int = 128):
    def wrapper_cache(func):
        func = lru_cache(maxsize=maxsize)(func)
        func.lifetime = timedelta(seconds=seconds)
        func.expiration = datetime.utcnow() + func.lifetime

        @wraps(func)
        def wrapped_func(*args, **kwargs):
            if datetime.utcnow() >= func.expiration:
                func.cache_clear()
                func.expiration = datetime.utcnow() + func.lifetime

            return func(*args, **kwargs)

        return wrapped_func

    return wrapper_cache


class BinanceConnectionError(Exception):
    pass


class BinanceApiAdapter:
    def __init__(self, binance_api_url: str, cache_ttl: int = 600):
        self.rest = Rest(base_url=binance_api_url)

        @timed_lru_cache(cache_ttl)
        def _get_coins_price() -> dict:
            try:
                result = self.rest.get(url="/price/")
            except HTTPError as e:
                raise BinanceConnectionError() from e
            return result

        self._get_coins_price = _get_coins_price

    def get_coin_price(self, coin: str, network: str) -> int:
        result = self._get_coins_price()
        return result[coin][network]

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
        except HTTPError as e:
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
        except HTTPError as e:
            raise BinanceConnectionError() from e
        return result
