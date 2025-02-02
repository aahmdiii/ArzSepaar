import base64
import json
from typing import (
    Any,
    cast,
)
from urllib.parse import (
    urlencode,
)

from cryptography.hazmat.primitives import (
    hashes,
    serialization,
)
from cryptography.hazmat.primitives.asymmetric import (
    padding,
)
from cryptography.hazmat.primitives.asymmetric.rsa import (
    RSAPrivateKey,
)
from typing_extensions import (
    Self,
)

from backend.libs.changelly.types import (
    CurrencyType,
    ErrorResponse,
    ErrorType,
    LimitError,
    PaymentMethod,
    ProviderCode,
    SupportedFlow,
)
from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)

CHANGELLY_CURRENCIES = {
    "USDTTRC20": "USDTRX",
    "USDTERC20": "USDT20",
    "USDTBEP20": "USDTBSC",
    "BNB": "BNBBSC",
    "USDCERC20": "USDC",
    "USDCBEP20": "USDCBSC",
}


def get_changelly_currency(currency: str) -> str:
    if currency in CHANGELLY_CURRENCIES:
        return CHANGELLY_CURRENCIES[currency]

    return currency


def get_standard_currency(currency: str) -> str:
    for key, value in CHANGELLY_CURRENCIES.items():
        if value == currency:
            return key

    return currency


class ChangellyConnectionError(Exception):
    pass


class ChangellyStatusError(Exception):
    pass


class ChangellyAdapter:
    def __init__(
        self: Self,
        api_url: str,
        public_key: str,
        private_key: str,
        api_version: str = "v1",
        proxy: str = None,
    ) -> None:
        self.api_url = api_url
        self.public_key = public_key
        self.private_key = self._load_private_key(private_key)
        self.api_version = api_version

        self.rest = Rest(base_url=api_url, proxy=proxy)

    @staticmethod
    def _load_private_key(private_key_base64: str) -> RSAPrivateKey:
        return cast(
            RSAPrivateKey,
            serialization.load_pem_private_key(
                base64.b64decode(private_key_base64),
                password=None,
            ),
        )

    def _get_signature(self, payload: str) -> str:
        signature = self.private_key.sign(
            payload.encode(),
            padding.PKCS1v15(),
            hashes.SHA256(),
        )
        return base64.b64encode(signature).decode()

    def _get_headers(self, path: str, message: dict[str, Any]) -> dict:
        payload = path + json.dumps(message, separators=(",", ":"))

        return {
            "Content-Type": "application/json",
            "X-Api-Key": self.public_key,
            "X-Api-Signature": self._get_signature(payload),
        }

    def _request(
        self,
        endpoint: str,
        method: str,
        message: dict[str, Any],
    ) -> dict | list:
        path = f"{self.api_url}/{endpoint}"

        headers = self._get_headers(path, message)

        try:
            if method == "POST":
                resp = self.rest.post(
                    url=endpoint,
                    headers=headers,
                    data=message,
                )
            elif method == "GET":
                resp = self.rest.get(
                    url=endpoint,
                    headers=headers,
                )
            else:
                raise Exception("method must be POST or GET")
        except HTTPError as e:
            raise ChangellyConnectionError(str(e)) from e

        return resp

    @staticmethod
    def _format_providers(providers: list[dict]):
        providers_data = []
        limit_errors = []
        country_error = False
        for provider in providers:
            if "errorType" in provider:
                if provider["errorType"] == "limits":
                    limits: list = provider["errorDetails"]
                    if limits:
                        error = {}
                        for limit in limits:
                            key = limit["cause"]
                            value = limit["value"]

                            error[key] = value

                        limit_errors.append(error)

                elif provider["errorType"] == "country":
                    country_error = True

                continue

            offers_data = []

            offers: list[dict] = provider["paymentMethodOffer"]
            for offer in offers:
                offer_data = {
                    "method": offer["method"].upper(),
                    "method_name": offer["methodName"],
                    "rate": offer["rate"],
                    "inverted_rate": offer["invertedRate"],
                    "fee": offer["fee"],
                    "amount_to": offer["amountExpectedTo"],
                }
                offers_data.append(offer_data)

            provider_data = {
                "provider_code": provider["providerCode"].upper(),
                "rate": provider["rate"],
                "inverted_rate": provider["invertedRate"],
                "fee": provider["fee"],
                "amount_from": provider["amountFrom"],
                "amount_to": provider["amountExpectedTo"],
                "offers": offers_data,
            }
            providers_data.append(provider_data)

        if providers_data:
            return providers_data

        if not providers_data and not limit_errors and not country_error:
            return ErrorResponse(
                type=ErrorType.NO_DETAIL,
                error=None,
            )

        # return limit error in a appropriate format
        min_limit = None
        max_limit = None
        for limit_error in limit_errors:
            min_value = limit_error.get("min")
            if min_value is not None:
                min_value = float(min_value)
                if min_limit is None:
                    min_limit = min_value
                else:
                    if min_value < min_limit:
                        min_limit = min_value

            max_value = limit_error.get("max")
            if max_value is not None:
                max_value = float(max_value)
                if max_limit is None:
                    max_limit = max_value
                else:
                    if max_value > max_limit:
                        max_limit = max_value

        if max_limit is None and min_limit is None:
            if not country_error:
                return ErrorResponse(
                    type=ErrorType.NO_DETAIL,
                    error=None,
                )

            return ErrorResponse(
                type=ErrorType.COUNTRY,
                error=None,
            )

        error = LimitError()
        if max_limit is not None:
            error["max"] = max_limit
        if min_limit is not None:
            error["min"] = min_limit

        return ErrorResponse(
            type=ErrorType.LIMIT,
            error=error,
        )

    @staticmethod
    def _format_order(order: dict) -> dict[str, Any]:
        return {
            "id": order["orderId"],
            "external_order_id": order["externalOrderId"],
            "external_user_id": order["externalUserId"],
            "type": order.get("type").upper() if order.get("type") else None,
            "status": order.get("status").upper() if order.get("status") else None,
            "provider_code": order["providerCode"].upper(),
            "currency_from": get_standard_currency(order["currencyFrom"]),
            "currency_to": get_standard_currency(order["currencyTo"]),
            "amount": order["amountFrom"],
            "country": order["country"],
            "state": order["state"],
            "wallet_address": order["walletAddress"],
            "wallet_extra_id": order["walletExtraId"],
            "refund_address": order.get("refundAddress"),
            "payment_method": order["paymentMethod"].upper(),
            "payin_amount": order.get("payinAmount"),
            "payin_currency": get_standard_currency(order["payinCurrency"])
            if order.get("payinCurrency")
            else None,
            "payout_amount": order.get("payoutAmount"),
            "payout_currency": get_standard_currency(order["payoutCurrency"])
            if order.get("payoutCurrency")
            else None,
            "created_at": order["createdAt"],
            "redirect_url": order["redirectUrl"],
        }

    def available_countries(
        self: Self,
        supported_flow: SupportedFlow,
    ) -> list[dict]:
        params = {"supportedFlow": supported_flow}
        query_string = urlencode(params)

        endpoint = f"{self.api_version}/available-countries" + "?" + query_string

        resp = self._request(endpoint, "GET", {})

        countries_data = []
        for country in resp:
            country_data = {
                "code": country["code"],
                "name": country["name"],
                "states": country.get("states", []),
            }

            countries_data.append(country_data)

        return countries_data

    def currencies(
        self: Self,
        supported_flow: SupportedFlow,
        type: CurrencyType,
    ) -> list[dict]:
        params = {
            "supportedFlow": supported_flow,
            "type": type,
        }
        query_string = urlencode(params)

        endpoint = f"{self.api_version}/currencies" + "?" + query_string

        resp = self._request(endpoint, "GET", {})

        currencies_data = []
        for currency in resp:
            currency_data = {
                "code": currency["ticker"],
                "name": currency["name"],
                "precision": currency["precision"],
                "extra_id_name": None,
                "network": None,
                "type": CurrencyType.FIAT,
            }
            if type == CurrencyType.CRYPTO:
                currency_data["extra_id_name"] = currency["extraIdName"]
                currency_data["network"] = currency["network"]
                currency_data["type"] = CurrencyType.CRYPTO
                currency_data["code"] = get_standard_currency(currency_data["code"])

            currencies_data.append(currency_data)

        return currencies_data

    def providers(self: Self) -> list[dict]:
        endpoint = f"{self.api_version}/providers"

        resp = self._request(endpoint, "GET", {})

        providers_data = []
        for provider in resp:
            provider_data = {
                "code": provider["code"],
                "name": provider["name"],
                "trust_pilot_rating": provider["trustPilotRating"],
                "icon_url": provider["iconUrl"],
            }

            providers_data.append(provider_data)

        return providers_data

    def sell_offers(
        self: Self,
        *,
        external_user_id: str,
        currency_from: str,
        currency_to: str,
        amount_from: float,
        country: str,
        state: str = "",
    ) -> list[dict]:
        params = {
            "currencyFrom": currency_from,
            "currencyTo": get_changelly_currency(currency_to),
            "amountFrom": amount_from,
            "country": country,
            "state": state,
            "externalUserId": external_user_id,
        }
        query_string = urlencode(params)

        endpoint = f"{self.api_version}/sell/offers" + "?" + query_string

        resp = self._request(endpoint, "GET", {})

        return self._format_providers(resp)

    def buy_offers(
        self: Self,
        *,
        external_user_id: str,
        currency_from: str,
        currency_to: str,
        amount_from: float,
        country: str,
        state: str = "",
    ) -> list[dict]:
        params = {
            "currencyFrom": currency_from,
            "currencyTo": get_changelly_currency(currency_to),
            "amountFrom": amount_from,
            "country": country,
            "state": state,
            "externalUserId": external_user_id,
        }
        query_string = urlencode(params)

        endpoint = f"{self.api_version}/offers" + "?" + query_string

        resp = self._request(endpoint, "GET", {})

        return self._format_providers(resp)

    def validate_address(
        self: Self,
        *,
        currency: str,
        wallet_address: str,
        wallet_extra_id: str = "",
    ) -> dict[str, Any]:
        body = {
            "currency": get_changelly_currency(currency),
            "walletAddress": wallet_address,
            "walletExtraId": wallet_extra_id,
        }

        endpoint = f"{self.api_version}/validate-address"

        return self._request(endpoint, "POST", body)

    def orders(
        self: Self,
        *,
        external_user_id: list[str] = [],
        external_order_id: list[str] = [],
        order_id: list[str] = [],
    ) -> list[dict]:
        params = {"limit": 100}

        if external_user_id:
            params["externalUserId"] = ",".join(external_user_id)

        if external_order_id:
            params["externalOrderId"] = ",".join(external_order_id)

        if order_id:
            params["orderId"] = ",".join(order_id)

        query_string = urlencode(params)

        endpoint = f"{self.api_version}/orders"
        if query_string:
            endpoint = endpoint + "?" + query_string

        resp = self._request(endpoint, "GET", {})
        orders_data = resp["orders"]

        orders = []
        for order in orders_data:
            formatted_order = self._format_order(order)
            orders.append(formatted_order)

        return orders

    def buy_order(
        self: Self,
        *,
        external_user_id: str,
        external_order_id: str,
        currency_from: str,
        currency_to: str,
        amount: float,
        country: str,
        wallet_address: str,
        provider_code: ProviderCode,
        payment_method: PaymentMethod = "",
        wallet_extra_id: str = None,
        state: str = None,
    ) -> dict[str, Any]:
        body = {
            "walletAddress": wallet_address,
            "externalOrderId": external_order_id,
            "externalUserId": external_user_id,
            "providerCode": provider_code,
            "currencyFrom": get_changelly_currency(currency_from),
            "currencyTo": get_changelly_currency(currency_to),
            "amountFrom": str(amount),
            "country": country,
        }

        if payment_method:
            body["paymentMethod"] = payment_method
        if state:
            body["state"] = state
        if wallet_extra_id:
            body["walletExtraId"] = wallet_extra_id

        endpoint = f"{self.api_version}/orders"
        order = self._request(endpoint, "POST", body)

        return self._format_order(order)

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
    ) -> dict[str, Any]:
        body = {
            "refundAddress": refund_address,
            "externalOrderId": external_order_id,
            "externalUserId": external_user_id,
            "providerCode": provider_code,
            "currencyFrom": get_changelly_currency(currency_from),
            "currencyTo": get_changelly_currency(currency_to),
            "amountFrom": amount,
            "country": country,
            "paymentMethod": payment_method,
            "state": state,
        }

        endpoint = f"{self.api_version}/sell/orders"
        order = self._request(endpoint, "POST", body)

        return self._format_order(order)

    def parse_webhook(self: Self, webhook_body: dict) -> dict[str, Any]:
        return self._format_order(webhook_body)
