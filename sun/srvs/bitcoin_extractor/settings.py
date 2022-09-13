import os


def get_or_raise_exception(key: str):
    if os.getenv(key) is None:
        raise Exception(f"Variable [{key}] not set in environment variables!")
    else:
        return os.getenv(key)


SLEEP_INTERVAL_IN_MINUTES = get_or_raise_exception("SLEEP_INTERVAL_IN_MINUTES")
BITCOIN_API_URL = get_or_raise_exception("BITCOIN_API_URL")
RABBIT_MQ_URL = get_or_raise_exception("RABBIT_MQ_URL")
RABBIT_MQ_QUEUE_TITLE = get_or_raise_exception("RABBIT_MQ_QUEUE_TITLE")
WALLETS_REDIS_URI = get_or_raise_exception("WALLETS_REDIS_URI")
CONFIGS_REDIS_URI = get_or_raise_exception("CONFIGS_REDIS_URI")
CRYPTO_API_URL = get_or_raise_exception("CRYPTO_API_URL")
CONFIGS_VARIABLE_EXPIRE_IN_MINUTES = get_or_raise_exception(
    "CONFIGS_VARIABLE_EXPIRE_IN_MINUTES"
)
DATETIME_FORMAT = "%Y-%m-%d %H:%M:%S"
