import datetime
from time import (
    sleep,
)

import pytz
from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)


class LiveCoinWatchError(Exception):
    pass


class LiveCoinWatchAdapter:
    coin_mapper: dict[str, str] = {
        "TON": "TONCOIN",
        "BSC-USD": "USDT",
        "BSC-USDC": "USDC",
    }

    def __init__(
        self,
        api_url: str,
        api_key: str,
        price_decimals: int = 10,
    ) -> None:
        self.rest = Rest(
            base_url=api_url,
            headers={"x-api-key": api_key},
        )
        self.price_decimals = price_decimals

    def get_currency_price_history(self: Self, coin: str, time: int) -> int:
        if coin == "USD":
            return 1 * (10**self.price_decimals)
        elif coin in self.coin_mapper.keys():
            coin = self.coin_mapper[coin]

        data = self.rest.post(
            url="/coins/single/history",
            data={
                "code": coin,
                "start": time - 500000,
                "end": time + 500000,
                "currency": "USD",
            },
        )

        price_ = data["history"][0]["rate"]
        price_ = int(price_ * 10**self.price_decimals)

        return price_

    def get_currency_price(self: Self, coin: str) -> int:
        if coin == "USD":
            return 1 * (10**self.price_decimals)
        elif coin in self.coin_mapper.keys():
            coin = self.coin_mapper[coin]

        now_in_utc = int(datetime.datetime.now(pytz.utc).timestamp())
        start = (
            now_in_utc - 300
        ) * 1000  # price within 5 minutes as the api preference
        end = now_in_utc * 1000
        try:
            data = self.rest.post(
                url="/coins/single/history",
                data={
                    "code": coin,
                    "start": start,
                    "end": end,
                    "currency": "USD",
                },
            )
        except HTTPError as e:
            raise LiveCoinWatchError(str(e)) from e

        if len(data["history"]) == 0:
            raise LiveCoinWatchError("price not available")
        price_ = data["history"][0]["rate"]
        price_ = int(price_ * 10**self.price_decimals)
        sleep(1)

        return price_
