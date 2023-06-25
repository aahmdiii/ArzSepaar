from django.conf import settings

if not hasattr(settings, "API"):
    settings.API = {}

DEBUG = settings.DEBUG
CRYPTO_MAX_DIGITS = settings.API.get("CRYPTO_MAX_DIGITS", 30)
CRYPTO_DECIMAL_PLACES = settings.API.get("CRYPTO_DECIMAL_PLACES", 0)
PRICE_MAX_DIGITS = settings.API.get("PRICE_MAX_DIGITS", 30)
PRICE_DECIMALS = settings.API.get("PRICE_DECIMALS", 10)
FAKE_WALLET = settings.API.get("FAKE_WALLET")
RABBIT_URL = settings.API.get("RABBIT_URL")
DISABLE_WITHDRAW: bool = settings.API.get("DISABLE_WITHDRAW")
WITHDRAW_RABBIT_QUEUE = settings.API.get("WITHDRAW_RABBIT_QUEUE")
BINANCE_API_URL = settings.API.get("BINANCE_API_URL", "http://binance-api/")
COIN_MARKET_CAP_API_URL = settings.API.get(
    "COIN_MARKET_CAP_API_URL", "https://pro-api.coinmarketcap.com/v2/tools/",
)
COIN_MARKET_CAP_SECRET_KEY = settings.API.get("COIN_MARKET_CAP_SECRET_KEY")
HOOKER_QUEUE = settings.API.get("HOOKER_QUEUE")
INVOICE_EXPIRATION: int = settings.API.get("INVOICE_EXPIRATION", 1200)
PERCENTAGE_MAX_DIGITS = settings.API.get("PERCENTAGE_MAX_DIGITS", 2)
PERCENTAGE_DECIMAL_PLACES = settings.API.get("PERCENTAGE_DECIMAL_PLACES", 2)
ROUND_DECIMAL = settings.API.get("ROUND_DECIMAL", 6)
ALLOWED_IP_LIST = settings.API.get("ALLOWED_IP_LIST")
