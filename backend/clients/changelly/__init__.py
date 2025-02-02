from requests.exceptions import (
    ConnectionError,
)
from typing_extensions import (
    Self,
)

from backend.libs.changelly import (
    CurrencyType,
    PaymentMethod,
    ProviderCode,
    SupportedFlow,
)
from backend.libs.log import (
    log,
)
from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)


class TransactionNotFoundError(Exception):
    pass


class ChangellyConnectionError(Exception):
    pass


class ChangellyClient:
    def __init__(self: Self, api_url: str) -> None:
        self.rest = Rest(base_url=api_url)

    def countries(
        self: Self,
        supported_flow: SupportedFlow,
    ) -> list[dict]:
        url = "/countries/"

        params = {"supported_flow": supported_flow}

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            log.error(f"countries error: {e}")
            raise ChangellyConnectionError from e

        return result

    def currencies(
        self: Self,
        supported_flow: SupportedFlow,
        type: CurrencyType,
    ) -> list[dict]:
        url = "/currencies/"

        params = {
            "supported_flow": supported_flow,
            "type": type,
        }

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            log.error(f"currencies error: {e}")
            raise ChangellyConnectionError from e

        return result

    def providers(self: Self) -> list[dict]:
        url = "/providers/"

        try:
            result = self.rest.get(url=url)
        except (ConnectionError, HTTPError) as e:
            log.error(f"providers error: {e}")
            raise ChangellyConnectionError from e

        return result

    def sell_offers(
        self: Self,
        *,
        external_user_id: str,
        currency_from: str,
        currency_to: str,
        amount_from: float,
        country: str,
        state: str = None,
    ) -> list[dict]:
        url = "/offers/sell/"

        params = {
            "external_user_id": external_user_id,
            "currency_from": currency_from,
            "currency_to": currency_to,
            "amount_from": amount_from,
            "country": country,
            "state": state,
        }

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            log.error(f"sell offers error: {e}")
            raise ChangellyConnectionError from e

        return result

    def buy_offers(
        self: Self,
        *,
        external_user_id: str,
        currency_from: str,
        currency_to: str,
        amount_from: float,
        country: str,
        state: str = None,
    ) -> list[dict]:
        url = "/offers/buy/"

        params = {
            "external_user_id": external_user_id,
            "currency_from": currency_from,
            "currency_to": currency_to,
            "amount_from": amount_from,
            "country": country,
            "state": state,
        }

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            log.error(f"buy offers error: {e}")
            raise ChangellyConnectionError from e

        return result

    def buy_order(
        self: Self,
        *,
        external_user_id: str,
        external_order_id: str,
        provider_code: ProviderCode,
        currency_from: str,
        currency_to: str,
        amount: float,
        country: str,
        wallet_address: str,
        wallet_extra_id: str,
        payment_method: PaymentMethod,
        state: str = "",
    ) -> dict:
        url = "/order/buy/"

        body = {
            "external_user_id": external_user_id,
            "external_order_id": external_order_id,
            "provider_code": provider_code,
            "currency_from": currency_from,
            "currency_to": currency_to,
            "amount": amount,
            "country": country,
            "wallet_address": wallet_address,
            "wallet_extra_id": wallet_extra_id,
            "payment_method": payment_method,
        }

        if state is not None:
            body["state"] = state

        try:
            result = self.rest.post(url=url, data=body)
        except (ConnectionError, HTTPError) as e:
            log.error(f"buy order error: {e}")
            raise ChangellyConnectionError from e

        return result

    def sell_order(
        self: Self,
        *,
        external_user_id: str,
        external_order_id: str,
        provider_code: ProviderCode,
        currency_from: str,
        currency_to: str,
        amount: float,
        country: str,
        refund_address: str,
        payment_method: PaymentMethod,
        state: str = "",
    ) -> dict:
        url = "/order/sell/"

        body = {
            "external_user_id": external_user_id,
            "external_order_id": external_order_id,
            "provider_code": provider_code,
            "currency_from": currency_from,
            "currency_to": currency_to,
            "amount": amount,
            "country": country,
            "refund_address": refund_address,
            "payment_method": payment_method,
            "state": state,
        }

        try:
            result = self.rest.post(url=url, data=body)
        except (ConnectionError, HTTPError) as e:
            log.error(f"sell order error: {e}")
            raise ChangellyConnectionError from e

        return result

    def orders(
        self: Self,
        external_user_id: list = [],
        external_order_id: list = [],
        order_id: list = [],
    ) -> dict:
        url = "/orders/"

        params = {
            "external_user_id": external_user_id,
            "external_order_id": external_order_id,
            "order_id": order_id,
        }

        try:
            result = self.rest.get(url=url, params=params)
        except (ConnectionError, HTTPError) as e:
            log.error(f"orders error: {e}")
            raise ChangellyConnectionError from e

        return result

    def parse_webhook(self: Self, webhook_body: dict) -> dict:
        url = "/parse-webhook/"

        try:
            result = self.rest.post(url=url, data=webhook_body)
        except (ConnectionError, HTTPError) as e:
            log.error(f"parse webhook error: {e}")
            raise ChangellyConnectionError from e

        return result
