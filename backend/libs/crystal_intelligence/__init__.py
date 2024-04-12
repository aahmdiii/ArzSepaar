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
    ) -> None:
        headers = None
        if api_key:
            headers = {"X-Auth-Apikey": api_key}

        self.rest = Rest(base_url=api_url, headers=headers)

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
        currency: str,
        token_id: int,
        name: str = "",
    ):
        url = "monitor/tx/add"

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
