from environs import Env

env = Env()
env.read_env()

BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
TRANSACTIONS_QUEUE = env.str("TRANSACTIONS_QUEUE")
GATEWAY_URL = env.str("GATEWAY_URL")
INTERVAL = env.int("INTERVAL")
COIN = env.str("COIN")
NETWORK = env.str("NETWORK")
WALLET_TTL = env.int("WALLET_TTL")
