from environs import Env

env = Env()
env.read_env()

BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
GATEWAY_URL = env.str("GATEWAY_URL")
RABBIT_URL = env.str("RABBIT_URL")
TRANSFER_QUEUE = env.str("TRANSFER_QUEUE")
SEND_QUEUE = env.str("SEND_QUEUE")
BANK_QUEUE = env.str("BANK_QUEUE")
NATIVE_COIN = env.str("NATIVE_COIN")
HOT_WALLET = env.str("HOT_WALLET")
BANK_PRIVATE_KEY = env.str("BANK_PRIVATE_KEY", default=None)
BANK_ADDRESS = env.str("BANK_ADDRESS", default=None)
MAX_FEE = env.int("MAX_FEE", default=None)
