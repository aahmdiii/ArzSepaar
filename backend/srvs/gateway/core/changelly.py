from uuid import (
    UUID,
)

from backend.clients.changelly import (
    ChangellyClient,
)
from backend.libs.changelly import (
    CurrencyType,
    ErrorResponse,
    ErrorType,
    PaymentMethod,
    ProviderCode,
    SupportedFlow,
)
from backend.libs.redis import (
    RedisAdapter,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.exceptions import (
    ChangellyAmountLimitError,
    NoOfferAvailableFiatInCountryPaymentError,
    NoOfferAvailableFiatPaymentError,
)
from backend.srvs.gateway.core.redis import (
    redis,
)
from backend.srvs.gateway.core.settings import (
    CHANGELLY_API_URL,
)


class Changelly:
    def __init__(self, client: ChangellyClient, rdb: RedisAdapter) -> None:
        self.client = client
        self.rdb: RedisAdapter = rdb

    @staticmethod
    def _handle_error(response: dict | list | ErrorResponse) -> dict | list:
        if "error" in response:
            error_type = response["type"]
            match error_type:
                case ErrorType.NO_DETAIL:
                    raise NoOfferAvailableFiatPaymentError

                case ErrorType.COUNTRY:
                    raise NoOfferAvailableFiatInCountryPaymentError

                case ErrorType.LIMIT:
                    min = response["error"].get("min")
                    max = response["error"].get("max")

                    msg = "The entered amount is outside the allowed range:"
                    if min:
                        msg += f" min is {min}."
                    if max:
                        msg += f" max is {max}."

                    raise ChangellyAmountLimitError(msg)

            raise NoOfferAvailableFiatPaymentError

        return response

    def countries(self, flow: SupportedFlow):
        cache_key = f"changelly_countries_{flow}"
        cached_countries = self.rdb.get(cache_key)
        if cached_countries:
            return cached_countries

        countries = self.client.countries(flow)
        self.rdb.set(cache_key, countries, expire=2 * 60)
        return countries

    def currencies(self, flow: SupportedFlow, type: CurrencyType):
        return self.client.currencies(flow, type)

    def providers(self):
        cache_key = "changelly_providers"
        cached_providers = self.rdb.get(cache_key)
        if cached_providers:
            return cached_providers

        providers = self.client.providers()
        self.rdb.set(cache_key, providers, expire=2 * 60)
        return providers

    def sell_offers(
        self: Self,
        *,
        external_user_id: str,
        currency_from: str,
        currency_to: str,
        amount_from: float,
        country: str,
        state: str = None,
    ):
        return self._handle_error(
            self.client.sell_offers(
                external_user_id=external_user_id,
                currency_from=currency_from,
                currency_to=currency_to,
                amount_from=amount_from,
                country=country,
                state=state,
            ),
        )

    def buy_offers(
        self: Self,
        *,
        external_user_id: str,
        currency_from: str,
        currency_to: str,
        amount_from: float,
        country: str,
        state: str = None,
        payment_id: UUID = None,
    ) -> list[dict]:
        if not payment_id:
            offers = self.client.buy_offers(
                external_user_id=external_user_id,
                currency_from=currency_from,
                currency_to=currency_to,
                amount_from=amount_from,
                country=country,
                state=state,
            )
            return self._handle_error(offers)

        cache_key = str(payment_id)
        cached_offers = self.rdb.get(cache_key)
        if cached_offers:
            return cached_offers

        offers = self.client.buy_offers(
            external_user_id=external_user_id,
            currency_from=currency_from,
            currency_to=currency_to,
            amount_from=amount_from,
            country=country,
            state=state,
        )
        offers = self._handle_error(offers)

        self.rdb.set(cache_key, offers, expire=5 * 60)
        return offers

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
        return self.client.buy_order(
            external_user_id=str(external_user_id),
            external_order_id=str(external_order_id),
            provider_code=provider_code,
            currency_from=currency_from,
            currency_to=currency_to,
            amount=amount,
            country=country,
            wallet_address=wallet_address,
            wallet_extra_id=wallet_extra_id,
            payment_method=payment_method,
            state=state,
        )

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
        return self.client.sell_order(
            external_user_id=external_user_id,
            external_order_id=external_order_id,
            provider_code=provider_code,
            currency_from=currency_from,
            currency_to=currency_to,
            amount=amount,
            country=country,
            refund_address=refund_address,
            payment_method=payment_method,
            state=state,
        )

    def orders(
        self: Self,
        external_user_id: list = [],
        external_order_id: list = [],
        order_id: list = [],
    ) -> dict:
        return self.client.orders(
            external_user_id=external_user_id,
            external_order_id=external_order_id,
            order_id=order_id,
        )

    def parse_webhook(self: Self, webhook_body: dict) -> dict:
        return self.client.parse_webhook(webhook_body)


changelly = Changelly(
    client=ChangellyClient(CHANGELLY_API_URL),
    rdb=redis,
)
