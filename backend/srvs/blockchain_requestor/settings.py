from environs import (
    Env,
)

env = Env()
env.read_env()

BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
RABBIT_URL = env.str("RABBIT_URL")
BLOCKCHAIN_REQUESTS_QUEUE = env.str("BLOCKCHAIN_REQUESTS_QUEUE")
GATEWAY_REQUESTS_QUEUE = env.str("GATEWAY_REQUESTS_QUEUE")
BANK_PRIVATE_KEY = env.str("BANK_PRIVATE_KEY", default=None)
BANK_ADDRESS = env.str("BANK_ADDRESS", default=None)
HOTWALLET_PRIVATE_KEY = env.str("HOTWALLET_PRIVATE_KEY", default=None)
