from typing_extensions import (
    Self,
)

from backend.libs.networks.rest import (
    Rest,
)


class LiveCoinWatchAdapter:
    def __init__(
        self,
        api_url: str,
        api_key: str,
        price_decimals=10,
    ) -> None:
        self.rest = Rest(
            base_url=api_url,
            headers={"x-api-key": api_key},
        )
        self.price_decimals = price_decimals

    def get_currency_price_history(self: Self, coin: str, time: int) -> int:
        if coin == "USDT":
            return 1 * (10**self.price_decimals)

        data = self.rest.post(
            url="/coins/single/history",
            data={
                "code": coin,
                "start": time - 500000,
                "end": time + 500000,
                "currency": "USDT",
            },
        )

        price_ = data["history"][0]["rate"]
        price_ = int(price_ * 10**self.price_decimals)

        return price_
