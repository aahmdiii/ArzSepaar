from django.conf import settings

if not hasattr(settings, "CRYPTO"):
    settings.CRYPTO = dict()

DEBUG = settings.DEBUG
CRYPTO_MAX_DIGITS = settings.CRYPTO.get("CRYPTO_MAX_DIGITS", 30)
CRYPTO_DECIMAL_PLACES = settings.CRYPTO.get("CRYPTO_DECIMAL_PLACES", 0)
PRICE_DECIMALS = settings.CRYPTO.get("PRICE_DECIMALS", 10)
FAKE_WALLET = settings.CRYPTO.get("FAKE_WALLET")
RABBIT_URL = settings.CRYPTO.get("RABBIT_URL")
DISABLE_WITHDRAW: bool = settings.CRYPTO.get("DISABLE_WITHDRAW")
WITHDRAW_RABBIT_QUEUE = settings.CRYPTO.get("WITHDRAW_RABBIT_QUEUE")
BINANCE_API_URL = settings.CRYPTO.get("BINANCE_API_URL", "http://binance-api/")
COIN_MARKET_CAP_API_URL = settings.CRYPTO.get("COIN_MARKET_CAP_API_URL", "https://pro-api.coinmarketcap.com/v2/tools/")
COIN_MARKET_CAP_SECRET_KEY = settings.CRYPTO.get("COIN_MARKET_CAP_SECRET_KEY")
HOOKER_QUEUE = settings.CRYPTO.get("HOOKER_QUEUE")
ORDER_EXPIRATION: int = settings.CRYPTO.get("ORDER_EXPIRATION", 600)
THRESHOLD_DECIMALS = settings.CRYPTO.get("THRESHOLD_DECIMALS", 1)
