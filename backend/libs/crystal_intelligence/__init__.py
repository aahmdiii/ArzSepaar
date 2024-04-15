from requests.exceptions import (
    ConnectionError,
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
from backend.types import (
    TransactionType,
)


class CrystalConnectionError(Exception):
    pass


class CrystalIntelligenceAdapter:
    def __init__(
        self: Self,
        api_url: str,
        api_key: str,
        currencies: list,
    ) -> None:
        headers = None
        if api_key:
            headers = {"X-Auth-Apikey": api_key}

        self.rest = Rest(base_url=api_url, headers=headers)

        currencies_list = []
        for currency in currencies:
            coin_code, native_coin = currency.split("-")
            currency_obj = {
                "coin_code": coin_code,
                "native_coin": native_coin,
                "token_id": None,
            }
            currencies_list.append(currency_obj)

        tokens = self.get_tokens()
        for currency_obj in currencies_list:
            for crystal_token in tokens:
                if (
                    crystal_token["symbol"].lower() == currency_obj["coin_code"]
                    and crystal_token["currency"] == currency_obj["native_coin"]
                ):
                    currency_obj["token_id"] = crystal_token["token_id"]

        self.currencies = currencies_list

    def _get_currency(self: Self, coin_code: str, native_coin: str) -> dict | None:
        if native_coin == "bnb":
            native_coin = "bsc"

        for currency_obj in self.currencies:
            if (
                currency_obj["coin_code"] == coin_code
                and currency_obj["native_coin"] == native_coin
            ):
                return currency_obj
        return None

    def get_tokens(self: Self) -> list[dict]:
        url = "/monitor/currency/list"
        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            raise CrystalConnectionError from e

        return result["data"]

    def add_transaction(
        self: Self,
        *,
        tx: str,
        direction: TransactionType,
        address: str,
        currency_code: str,
        native_coin: str,
        name: str = "",
    ):
        url = "monitor/tx/add"
        currency_obj = self._get_currency(
            coin_code=currency_code,
            native_coin=native_coin,
        )

        currency = currency_obj.get("native_coin")
        token_id = currency_obj.get("token_id")

        body = {
            "token_id": token_id,
            "tx": tx,
            "direction": direction,
            "address": address,
            "name": name,
            "currency": currency,
        }

        try:
            result = self.rest.post(url=url, data=body)
        except (ConnectionError, HTTPError) as e:
            raise CrystalConnectionError from e

        return result["data"]

    def get_transactions(self: Self, txs: list[str]) -> dict:
        url = "monitor/batch/txs"

        body = {
            "filter": {
                "txs": txs,
            },
        }

        try:
            result = self.rest.post(url=url, data=body)
        except (ConnectionError, HTTPError) as e:
            raise CrystalConnectionError from e

        return result["data"]
