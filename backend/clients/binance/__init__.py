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


class BinanceConnectionError(Exception):
    pass


class BinanceClient:
    def __init__(
        self: Self,
        binance_api_url: str,
        price_decimals: int = 10,
    ) -> None:
        self.rest = Rest(base_url=binance_api_url)
        self.price_decimals = price_decimals

        def _get_currency_price(currency: str) -> dict:
            return self.rest.get(url=f"/price/?symbol={currency}USDT")

        self._get_currency_price = _get_currency_price

    def get_currency_price(self: Self, currency: str) -> int:
        if currency == "USDT":
            return 1 * (10**self.price_decimals)

        try:
            currency_with_price = self._get_currency_price(currency)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e

        return int(
            float(currency_with_price["price"]) * (10**self.price_decimals),
        )

    def get_deposit_address(
        self: Self,
        coin_code: str,
        network_name: str,
    ) -> str:
        url = f"/deposit-address/?currency={coin_code}&network={network_name}"
        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e

        return result["address"]

    def post_withdrawal(
        self: Self,
        withdraw_order_id: str,
        coin: str,
        network: str,
        amount: float,
        address: str,
    ) -> dict:
        payload = {
            "coin": coin,
            "network": network,
            "amount": amount,
            "address": address,
            "withdraw_order_id": withdraw_order_id,
        }
        try:
            result = self.rest.post(url="/withdraw/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e
        return result

    def get_withdraw_details(
        self: Self,
        withdraw_order_id: str,
    ) -> dict:
        url = f"/withdraw/{withdraw_order_id}/"
        try:
            result = self.rest.get(url=url)
            if "txId" not in result:
                raise TransactionNotFoundError("Transaction Not Found")
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e
        return result

    def sell(
        self: Self,
        origin_coin_code: str,
        destination_coin_code: str,
        amount: float,
    ) -> dict:
        payload = {
            "origin_coin_code": origin_coin_code,
            "destination_coin_code": destination_coin_code,
            "side": "SELL",
            "quantity": amount,
        }
        try:
            result = self.rest.post(url="/order/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e
        return result

    def convert(
        self: Self,
        origin_coin_code: str,
        destination_coin_code: str,
        amount: float,
    ) -> dict:
        payload = {
            "origin_coin_code": origin_coin_code,
            "destination_coin_code": destination_coin_code,
            "side": "SELL",
            "quantity": amount,
        }
        try:
            result = self.rest.post(url="/convert/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e
        return result

    def buy(
        self: Self,
        origin_coin_code: str,
        destination_coin_code: str,
        amount: float,
        is_quote: bool = False,
    ) -> dict:
        payload = {
            "origin_coin_code": origin_coin_code,
            "destination_coin_code": destination_coin_code,
            "side": "BUY",
            "quantity": amount,
            "is_quote": is_quote,
        }
        try:
            result = self.rest.post(url="/order/", data=payload)
        except (ConnectionError, HTTPError) as e:
            raise BinanceConnectionError from e
        return result


class AsyncBinanceClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )
        self._loop = asyncio.new_event_loop()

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

    def withdraw_and_update_conversion(
        self: Self,
        conversion_id: str,
        coin_code: str,
        native_coin_code: str,
        amount: float,
        address: str,
    ) -> None:
        payload = {
            "coin_code": coin_code,
            "native_coin_code": native_coin_code,
            "amount": amount,
            "address": address,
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

    def buy(
        self: Self,
        transaction_request_id: str,
        origin_coin_code: str,
        amount: float,
        is_quote: bool = False,
    ) -> None:
        payload = {
            "transaction_request_id": transaction_request_id,
            "origin_coin_code": origin_coin_code,
            "destination_coin_code": "EUR",
            "amount": amount,
            "is_quote": is_quote,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "buy",
                    "payload": payload,
                },
            ),
        )

    def convert(
        self: Self,
        conversion_id: str,
        origin_coin_code: str,
        destination_coin_code: str,
        amount: float,
    ) -> None:
        payload = {
            "conversion_id": conversion_id,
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

    def verify_withdraw(self: Self, withdraw_order_id: str) -> None:
        payload = {
            "withdraw_order_id": withdraw_order_id,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "verify_withdraw",
                    "payload": payload,
                },
            ),
        )

    def bank_deposit_verify_withdraw(
        self: Self,
        bank_deposit_id: str,
        withdraw_order_id: str,
    ) -> None:
        payload = {
            "withdraw_order_id": withdraw_order_id,
            "bank_deposit_id": bank_deposit_id,
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "bank_deposit_verify_withdraw",
                    "payload": payload,
                },
            ),
        )
