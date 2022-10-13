from environs import Env

env = Env()
env.read_env()

BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
GATEWAY_URL = env.str("GATEWAY_URL")
RABBIT_URL = env.str("RABBIT_URL")
TRANSFER_QUEUE = env.str("TRANSFER_QUEUE")
SEND_QUEUE = env.str("SEND_QUEUE")
BANK_QUEUE = env.str("BANK_QUEUE")

NATIVE = env.bool("NATIVE")
BANK_PRIVATE_KEY = ""
if not NATIVE:
    BANK_PRIVATE_KEY = env.str("BANK_PRIVATE_KEY")
