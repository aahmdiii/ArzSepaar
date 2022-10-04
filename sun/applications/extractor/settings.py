from environs import Env

env = Env()
env.read_env()

BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
GATEWAY_URL = env.str("GATEWAY_URL")
WALLET_DELAY = env.int("WALLET_DELAY")
BLOCKCHAIN_DELAY = env.int("BLOCKCHAIN_DELAY")
COIN = env.str("COIN")
WALLET_TTL = env.int("WALLET_TTL")
