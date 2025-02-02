import base64
import hashlib
import hmac
from datetime import (
    UTC as UTC_TIMEZONE,
    datetime,
)
from urllib.parse import (
    quote,
    urlparse,
)

from backend.types import (
    HTXOrderType,
)
from typing_extensions import (
    Self,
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


class HTXConnectionError(Exception):
    pass


class HTXStatusError(Exception):
    pass


def get_chain_for_htx(currency: str, chain: str) -> str:
    if chain.lower() == "erc20usdt":
        chain = "usdterc20"
    elif chain.lower() in ("trc20trx", "bep20bnb"):
        chain = f"{currency}1"
    elif chain.lower() in ("erc20eth", "tonton", "erc20usdc"):
        chain = currency

    return chain


class HTXAdapter:
    params = {
        "SignatureVersion": "2",
        "SignatureMethod": "HmacSHA256",
    }

    def __init__(
        self: Self,
        api_url: str,
        api_key: str,
        api_secret: str,
        account_id: str,
        proxy: str = None,
    ) -> None:
        self.api_url = api_url
        self.api_key = api_key
        self.api_secret = api_secret
        self.account_id = account_id

        self.rest = Rest(base_url=api_url, proxy=proxy)

    def _create_signature(
        self,
        method: str,
        endpoint: str,
        time: str,
        query_params: dict = {},
    ) -> str:
        host = urlparse(self.api_url).hostname

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": time,
            **query_params,
        }

        keys = sorted(params.keys())
        query_str = "&".join(
            ["{}={}".format(key, quote(params[key], safe="")) for key in keys],
        )

        log.info(f"htx payload: {query_str}")

        payload = f"{method}\n{host}\n{endpoint}\n{query_str}"
        encoded_payload = payload.encode("utf-8")

        log.info(f"htx payload: {encoded_payload}")

        secret_key = self.api_secret.encode("utf-8")
        dig = hmac.new(
            secret_key,
            msg=encoded_payload,
            digestmod=hashlib.sha256,
        ).digest()

        log.info(f"htx dig: {dig}")

        return base64.b64encode(dig).decode()

    def account(self) -> dict:
        endpoint = "/v1/account/accounts"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
        }

        try:
            resp = self.rest.get(
                url=endpoint,
                params=params,
            )
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e
        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        return resp

    def balance(self, account_id) -> dict:
        endpoint = f"/v1/account/accounts/{account_id}/balance"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
        }

        try:
            resp = self.rest.get(
                url=endpoint,
                params=params,
            )
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e
        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        currencies = []
        data = resp["data"]
        for currency_data in data["list"]:
            balance = currency_data["balance"]
            available = currency_data.get("available")

            if balance != "0" or available not in ("0", None):
                currencies.append(currency_data)

        return {"balances": currencies}

    def currency_info(self, currency: str, network_token: str) -> dict:
        endpoint = "/v2/reference/currencies"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        query_params = {
            "currency": currency,
        }

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
            query_params,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
            **query_params,
        }

        try:
            resp = self.rest.get(
                url=endpoint,
                params=params,
            )
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e

        code = resp["code"]
        if str(code) != "200":
            raise HTXStatusError(resp)

        data = resp["data"]
        if not data:
            return {"data": data}

        chain = currency
        if network_token:
            chain = f"{network_token}{currency}"

        selected_chain = get_chain_for_htx(currency, chain)

        coin = data[0]
        currencies = coin["chains"]

        selected_currency = None
        for currency_detail in currencies:
            if currency_detail["chain"] == selected_chain:
                selected_currency = currency_detail
                break

        if not selected_currency:
            raise HTXStatusError("currency not found")

        deposit_status = False
        if selected_currency["depositStatus"] == "allowed":
            deposit_status = True

        withdraw_status = False
        if selected_currency["withdrawStatus"] == "allowed":
            withdraw_status = True

        return {
            "chain": selected_currency["chain"],
            "deposit_status": deposit_status,
            "withdraw_status": withdraw_status,
            "withdraw_precision": selected_currency["withdrawPrecision"],
            "withdraw_fee": selected_currency["transactFeeWithdraw"],
        }

    def order(
        self,
        symbol: str,
        amount: float,
        order_type: HTXOrderType,
        client_order_id: str,
    ) -> dict:
        endpoint = "/v1/order/orders/place"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        signature = self._create_signature(
            "POST",
            endpoint,
            now,
        )

        body = {
            "account-id": self.account_id,
            "symbol": symbol,
            "amount": amount,
            "type": order_type,
            "source": "spot-api",
            "client-order-id": client_order_id,
        }

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
        }

        try:
            resp = self.rest.post(
                url=endpoint,
                data=body,
                params=params,
            )
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e

        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        return {"order_id": resp["data"]}

    def get_order(self, client_order_id: str) -> dict:
        endpoint = "/v1/order/orders/getClientOrder"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        query_params = {"clientOrderId": client_order_id}

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
            query_params,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
            **query_params,
        }

        try:
            resp = self.rest.get(
                url=endpoint,
                params=params,
            )
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e

        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        data = resp["data"]

        return {
            "type": data["type"],
            "amount": float(data["amount"]),
            "fee": float(data["field-fees"]),
            "state": data["state"],
            "filled-cash-amount": float(data["field-cash-amount"]),
            "filled-amount": float(data["field-amount"]),
        }

    def get_withdrawal(self, client_order_id: str) -> dict:
        endpoint = "/v1/query/withdraw/client-order-id"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        query_params = {"clientOrderId": client_order_id}

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
            query_params,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
            **query_params,
        }

        try:
            resp = self.rest.get(
                url=endpoint,
                params=params,
            )
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e

        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        data = resp["data"]

        chain: str = data["chain"]
        currency: str = data["currency"]
        network_token = chain.replace(currency, "")

        return {
            "address": data["address"],
            "from_address": data.get("from-address", ""),
            "order-id": data["client-order-id"],
            "tx_hash": data["tx-hash"],
            "type": data["type"],
            "currency": currency,
            "network_token": network_token,
            "fee": data["fee"],
            "state": data["state"],
            "amount": data["amount"],
            "time": data["created-at"],
        }

    def create_withdrawal(
        self,
        address: str,
        currency: str,
        amount: float,
        network_token: str,
        client_order_id: str,
    ) -> dict | None:
        endpoint = "/v1/dw/withdraw/api/create"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        signature = self._create_signature(
            "POST",
            endpoint,
            now,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
        }

        chain = currency
        if network_token:
            chain = f"{network_token}{currency}"

        chain = get_chain_for_htx(currency, chain)

        body = {
            "address": address,
            "currency": currency.lower(),
            "amount": amount,
            "chain": chain.lower(),
            "client-order-id": client_order_id,
        }

        try:
            resp = self.rest.post(
                url=endpoint,
                data=body,
                params=params,
            )

            log.info(f"htx withdrawal: {resp}")

        except HTTPError as e:
            log.info(f"htx withdrawal error: {e}")
            raise HTXConnectionError(str(e)) from e

        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        return {"withdrawal_id": resp["data"]}

    def get_deposit_address(self, currency: str, network: str) -> dict | None:
        endpoint = "/v2/account/deposit/address"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        query_params = {"currency": currency}

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
            query_params,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
            **query_params,
        }

        log.info(f"htx address: {params}")

        try:
            resp = self.rest.get(url=endpoint, params=params)
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e

        status = resp["code"]
        if status != 200:
            raise HTXStatusError(resp)

        chain = currency
        if network:
            chain = f"{network}{currency}"

        chain = get_chain_for_htx(currency, chain)
        data = resp["data"]

        address = None
        for deposit_address in data:
            if deposit_address["chain"] == chain:
                address = deposit_address["address"]
                break

        if address is None:
            raise HTXConnectionError("address does not found for this network")

        return {"address": address}

    def get_deposit(self, currency: str, tx_hash: str) -> dict | None:
        endpoint = "/v1/query/deposit-withdraw"
        now = datetime.now(UTC_TIMEZONE).strftime("%Y-%m-%dT%H:%M:%S")

        query_params = {
            "type": "deposit",
            "currency": currency,
            "size": "500",
        }

        signature = self._create_signature(
            "GET",
            endpoint,
            now,
            query_params,
        )

        params = self.params.copy()
        params |= {
            "AccessKeyId": self.api_key,
            "Timestamp": now,
            "Signature": signature,
            **query_params,
        }

        try:
            resp = self.rest.get(url=endpoint, params=params)
        except HTTPError as e:
            raise HTXConnectionError(str(e)) from e

        status = resp["status"]
        if status != "ok":
            raise HTXStatusError(resp)

        data = resp["data"]
        deposit = None
        for deposit_data in data:
            if deposit_data["tx-hash"] == tx_hash:
                deposit = deposit_data
                break

        if deposit is None:
            raise HTXConnectionError("deposit does not found with this tx-hash")

        return {
            "currency": deposit["currency"],
            "chain": deposit["chain"],
            "tx-hash": deposit["tx-hash"],
            "amount": deposit["amount"],
            "address": deposit["address"],
            "state": deposit["state"],
        }
