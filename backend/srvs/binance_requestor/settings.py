from environs import Env

env = Env()
env.read_env()

BINANCE_API_URL = env.str("BINANCE_API_URL")
RABBIT_URL = env.str("RABBIT_URL")
BINANCE_REQUESTS_QUEUE = env.str("BINANCE_REQUESTS_QUEUE")
GATEWAY_REQUESTS_QUEUE = env.str("GATEWAY_REQUESTS_QUEUE")
