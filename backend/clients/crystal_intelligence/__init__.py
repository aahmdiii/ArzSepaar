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
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.types import (
    CrystalTransaction,
    TransactionType,
)


class CrystalConnectionError(Exception):
    pass


class CrystalIntelligenceClient:
    def __init__(
        self: Self,
        api_url: str,
        gateway_currencies: list | None = None,
    ) -> None:

        self.rest = Rest(base_url=api_url)

        currencies = {}
        for currency in gateway_currencies:
            currency_name = currency["name"]
            currency_coin_code = currency["coin_code"].lower()
            currency_native_coin = currency["native_coin"].lower()

            if currency_native_coin == "bnb":
                currency_native_coin = "bsc"

            currencies[currency_name] = {
                "coin_code": currency_coin_code,
                "native_coin": currency_native_coin,
                "token_id": None,
            }

        crystal_tokens = self._get_tokens()
        for currency_code, currency_data in currencies.items():
            for crystal_token in crystal_tokens:
                if (
                    crystal_token["symbol"].lower() == currency_data["coin_code"] and
                    crystal_token["currency"] == currency_data["native_coin"]
                ):
                    currencies[currency_code]["token_id"] = crystal_token["token_id"]

        self.currencies = currencies

    def _get_tokens(self: Self) -> dict:
        url = "/tokens/"
        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            raise CrystalConnectionError from e

        return result

    def get_currency_token_id(self: Self, currency_name: str) -> str | None:
        currency = self.currencies.get(currency_name)
        if currency:
            return currency.get("token_id")
        return None

    def get_currency_native_coin(self: Self, currency_name: str) -> str | None:
        currency = self.currencies.get(currency_name)
        if currency:
            return currency.get("native_coin")
        return None

    def add_transaction(  # noqa: PLR0913
        self: Self,
        *,
        tx_hash: str,
        direction: TransactionType,
        address: str,
        currency: str,
        name: str = "",
    ) -> dict:
        url = "/add-tx/"

        body = {
            "token_id": self.get_currency_token_id(currency_name=currency),
            "tx": tx_hash,
            "direction": direction,
            "address": address,
            "name": name,
            "currency": self.get_currency_native_coin(currency_name=currency),
        }

        try:
            result = self.rest.post(url=url, data=body)
        except (ConnectionError, HTTPError) as e:
            raise CrystalConnectionError from e

        return result

    def get_transaction(self: Self, tx: str) -> dict:
        url = f"/get-tx/?tx={tx}"

        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            raise CrystalConnectionError from e

        return result


class AsyncCrystalIntelligenceClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )

    def add_transaction(self: Self, transaction: CrystalTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "add_transaction",
                "payload": transaction,
            },
        )

    def get_transaction(self: Self, transaction: CrystalTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "get_transaction",
                "payload": transaction,
            },
        )

