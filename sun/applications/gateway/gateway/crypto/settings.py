from django.conf import settings

if not hasattr(settings, "CRYPTO"):
    settings.CRYPTO = dict()

DEBUG = settings.DEBUG
CRYPTO_MAX_DIGITS = settings.CRYPTO.get("CRYPTO_MAX_DIGITS", 30)
CRYPTO_DECIMAL_PLACES = settings.CRYPTO.get("CRYPTO_DECIMAL_PLACES", 0)
PRICE_DECIMALS = settings.CRYPTO.get("PRICE_DECIMALS", 10)
FAKE_WALLET = settings.CRYPTO.get("FAKE_WALLET", False)
RABBIT_URL = settings.CRYPTO.get("RABBIT_URL")
WITHDRAW_RABBIT_QUEUE = settings.CRYPTO.get("WITHDRAW_RABBIT_QUEUE")
HOOKER_QUEUE = settings.CRYPTO.get("HOOKER_QUEUE")
