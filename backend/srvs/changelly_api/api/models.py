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

