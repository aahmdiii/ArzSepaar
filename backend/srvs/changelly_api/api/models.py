from typing import Optional

from backend.libs.changelly import (
    SupportedFlow,
    PaymentMethod,
    ProviderCode,
)
from backend.libs.changelly.types import CurrencyType
from backend.libs.rest.validators import (
    PydanticValidator,
)


class CountryValidator(PydanticValidator):
    supported_flow: SupportedFlow


class CurrencyValidator(PydanticValidator):
    supported_flow: SupportedFlow
    type: CurrencyType


class OfferValidator(PydanticValidator):
    external_user_id: str
    currency_from: str
    currency_to: str
    amount_from: float
    country: str
    state: Optional[str] = None


class AddressValidator(PydanticValidator):
    currency: str
    address: str
    extra_id: str


class BuyOrderValidator(PydanticValidator):
    external_user_id: str
    external_order_id: str
    provider_code: ProviderCode
    currency_from: str
    currency_to: str
    amount: float
    country: str
    wallet_address: str
    wallet_extra_id: str = ""
    payment_method: PaymentMethod = ""
    state: str = None


class SellOrderValidator(PydanticValidator):
    external_user_id: str
    external_order_id: str
    provider_code: ProviderCode
    currency_from: str
    currency_to: str
    amount: float
    country: str
    refund_address: str
    payment_method: PaymentMethod
    state: str = None


class GetOrderValidator(PydanticValidator):
    external_user_id: list[str] = []
    external_order_id: list[str] = []
    order_id: list[str] = []


class WebhookOrderValidator(PydanticValidator):
    orderId: str
    status: str
    externalOrderId: str
    externalUserId: str | None = None
    currencyFrom: str
    currencyTo: str
    amountFrom: str
    createdAt: str
    payinAmount: float | None
    payoutAmount: float | None
    payinCurrency: str | None = None
    payoutCurrency: str | None = None
    providerCode: str | None = None
    country: str | None = None
    state: str | None = None
    ip: str | None = None
    walletAddress: str
    walletExtraId: str | None = None
    paymentMethod: str
    userAgent: dict | None = None
    metadata: dict | None = None
    redirectUrl: str | None = None

