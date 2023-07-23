
from backend.libs.networks.http import HTTPError
from backend.libs.networks.rest import Rest


class CoinMarketCapError(Exception):
    pass


class CoinMarketCapAdapter:
    def __init__(
        self,
        coin_market_cap_api_url: str,
        coin_market_cap_secret_key: str,
        price_decimals=10,
    ) -> None:
        self.rest = Rest(
            base_url=coin_market_cap_api_url,
            headers={"X-CMC_PRO_API_KEY": coin_market_cap_secret_key},
        )
        self.price_decimals = price_decimals

    def get_currency_price(self, currency: str) -> int:
        if currency == "USDT":
            return 1 * (10 ** self.price_decimals)

        try:
            currency_with_price = self.rest.get(
                url="/v2/tools/price-conversion",
                query_params={
                    "symbol": currency,
                    "amount": 1,
                    "convert": "USDT",
                },
            )
        except HTTPError as e:
            raise CoinMarketCapError(str(e)) from e

        price_ = None
        for data in currency_with_price["data"]:
            if data["symbol"] == currency:
                currency_ = data["quote"]["USDT"]
                price_ = currency_["price"]

        if not price_:
            # TODO: raise a custom error
            raise Exception("Price not found")

        return int(price_ * (10 ** self.price_decimals))
