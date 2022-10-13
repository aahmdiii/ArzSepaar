from environs import Env

env = Env()
env.read_env()

BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
BANK_PRIVATE_KEY = env.str("BANK_PRIVATE_KEY")
GATEWAY_URL = env.str("GATEWAY_URL")
NATIVE = env.bool("NATIVE")
RABBIT_URL = env.str("RABBIT_URL")
TRANSFER_QUEUE = env.str("TRANSFER_QUEUE")
SEND_QUEUE = env.str("SEND_QUEUE")
BANK_QUEUE = env.str("BANK_QUEUE")
