import asyncio

from backend.types import (
    CrystalTransaction,
    TransactionType,
)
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


class CrystalConnectionError(Exception):
    pass


class CrystalIntelligenceClient:
    def __init__(
        self: Self,
        api_url: str,
    ) -> None:
        self.rest = Rest(base_url=api_url)

    def add_transaction(
        self: Self,
        *,
        tx_hash: str,
        direction: TransactionType,
        address: str,
        currency_code: str,
        native_coin: str,
        name: str = "",
    ) -> dict:
        url = "/add-tx/"

        body = {
            "tx": tx_hash,
            "direction": direction,
            "address": address,
            "name": name,
            "currency_code": currency_code,
            "native_coin": native_coin,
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
        self._loop = asyncio.new_event_loop()

    def add_transaction(self: Self, transaction: CrystalTransaction) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "add_transaction",
                    "payload": transaction,
                },
            ),
        )

    def get_transaction(self: Self, transaction: CrystalTransaction) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "get_transaction",
                    "payload": transaction,
                },
            ),
        )
