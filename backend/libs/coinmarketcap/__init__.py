from time import (
    sleep,
)

from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)


class CoinMarketCapError(Exception):
    pass


class CoinMarketCapAdapter:
    currency_mapper: dict[str, str] = {
        "BSC-USD": "USDT",
        "BSC-USDC": "USDC",
    }

    def __init__(
        self,
        api_url: str,
        secret_key: str,
        price_decimals: int,
    ) -> None:
        self.rest = Rest(
            base_url=api_url,
            headers={"X-CMC_PRO_API_KEY": secret_key},
        )
        self.price_decimals = price_decimals

    def get_currency_price(self: Self, currency: str) -> int:
        if currency in ("USD",):
            return 1 * (10**self.price_decimals)
        elif currency in self.currency_mapper.keys():
            currency = self.currency_mapper[currency]

        try:
            currency_with_price = self.rest.get(
                url="/v2/tools/price-conversion",
                params={
                    "symbol": currency,
                    "amount": 1,
                    "convert": "USD",
                },
            )
        except HTTPError as e:
            raise CoinMarketCapError(str(e)) from e

        currency_ = currency_with_price["data"][0]["quote"]["USD"]
        price_ = currency_["price"]
        sleep(1)

        return int(price_ * (10**self.price_decimals))
