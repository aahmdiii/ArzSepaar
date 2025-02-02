from enum import (
    StrEnum,
)
from typing import (
    NotRequired,
    TypedDict,
)


class SupportedFlow(StrEnum):
    SELL = "sell"
    BUY = "buy"


class CurrencyType(StrEnum):
    CRYPTO = "crypto"
    FIAT = "fiat"


class PaymentMethod(StrEnum):
    CARD = "card"
    IDEAL = "IDEAL"
    GBP_BANK_TRANSFER = "gbp_bank_transfer"
    SEPA_BANK_TRANSFER = "sepa_bank_transfer"
    APPLE_PAY = "apple_pay"
    YELLOW_CARD_BANK_TRANSFER = "yellow_card_bank_transfer"
    PIX = "PIX"
    PAY_ID = "pay_id"
    PAY_PAL = "pay_pal"


class ProviderCode(StrEnum):
    BANXA = "banxa"
    KADO = "kado"
    MOONPAY = "moonpay"
    TRANSAK = "transak"
    WERT = "wert"


class ErrorType(StrEnum):
    LIMIT = "LIMIT"
    COUNTRY = "COUNTRY"
    NO_DETAIL = "NO_DETAIL"


class LimitError(TypedDict):
    min: NotRequired[float]
    max: NotRequired[float]


class ErrorResponse(TypedDict):
    type: ErrorType
    error: LimitError | None
