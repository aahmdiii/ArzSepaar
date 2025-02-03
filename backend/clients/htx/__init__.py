import asyncio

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


class TransactionNotFoundError(Exception):
    pass


class HTXConnectionError(Exception):
    pass


class HTXClient:
    def __init__(self: Self, htx_api_url: str) -> None:
        self.rest = Rest(base_url=htx_api_url)

    def get_deposit_address(
        self: Self,
        coin_code: str,
        network_token: str = None,
    ) -> str:
        url = "/address/"

        params = {"currency": coin_code.lower()}
        if network_token:
            params["network"] = network_token.lower()

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e

        return result["address"]

    def get_currency(
        self: Self,
        coin_code: str,
        network_token: str = None,
    ) -> dict:
        url = "/currency/"

        params = {
            "currency": coin_code.lower(),
            "network": network_token.lower(),
        }

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e

        return result

    def get_deposit(
        self: Self,
        coin_code: str,
        tx_hash: str,
    ) -> dict:
        url = "/deposit/"
        params = {
            "currency": coin_code,
            "tx_hash": tx_hash,
        }

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e

        return result

    def post_withdrawal(
        self: Self,
        *,
        client_order_id: str,
        coin: str,
        network_token_standard: str,
        amount: float,
        address: str,
    ) -> dict:
        payload = {
            "currency": coin,
            "network_token": network_token_standard,
            "amount": amount,
            "address": address,
            "client_order_id": client_order_id,
        }
        try:
            result = self.rest.post(url="/withdrawal/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e
        return result

    def get_withdrawal(self: Self, client_order_id: str) -> dict:
        url = f"/withdrawal/{client_order_id}/"
        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e
        return result

    def get_currency_balance(self: Self, account_id: int, currency: str) -> dict:
        url = f"/account/{account_id}/balance/{currency}/"
        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e
        return result

    def convert(
        self: Self,
        origin_coin: str,
        destination_coin: str,
        amount: float,
        client_order_id: str,
    ) -> dict:
        payload = {
            "origin_coin": origin_coin,
            "destination_coin": destination_coin,
            "client_order_id": client_order_id,
            "amount": amount,
        }
        try:
            result = self.rest.post(url="/convert/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise HTXConnectionError from e
        return result


class AsyncHTXClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )
        self._loop = asyncio.new_event_loop()

    def convert(
        self: Self,
        client_order_id: str,
        origin_coin_code: str,
        destination_coin_code: str,
        amount: float,
    ) -> None:
        payload = {
            "client_order_id": client_order_id,
            "origin_coin_code": origin_coin_code,
            "destination_coin_code": destination_coin_code,
            "amount": amount,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "convert",
                    "payload": payload,
                },
            ),
        )

    def withdraw_and_update_conversion(
        self: Self,
        client_order_id: str,
        conversion_id: str,
        coin_code: str,
        network_token: str,
        amount: float,
        address: str,
    ) -> None:
        payload = {
            "coin_code": coin_code,
            "network_token": network_token,
            "amount": amount,
            "address": address,
            "client_order_id": client_order_id,
            "conversion_id": conversion_id,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "withdraw_and_update_conversion",
                    "payload": payload,
                },
            ),
        )

    def post_withdrawal(
        self: Self,
        withdraw_order_id: str,
        coin: str,
        network: str,
        amount: float,
        address: str,
    ) -> None:
        payload = {
            "coin": coin,
            "network": network,
            "amount": amount,
            "address": address,
            "withdraw_order_id": withdraw_order_id,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "post_withdrawal",
                    "payload": payload,
                },
            ),
        )

    def verify_withdraw(
        self: Self,
        client_order_id: str,
        conversion_id: str,
    ) -> None:
        payload = {
            "client_order_id": client_order_id,
            "conversion_id": conversion_id,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "verify_withdraw",
                    "payload": payload,
                },
            ),
        )
