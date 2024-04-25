from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", False)
BLOCKCHAIN_API_URL = env.str("BLOCKCHAIN_API_URL")
RABBIT_URL = env.str("RABBIT_URL")
GATEWAY_QUEUE = env.str("GATEWAY_QUEUE")
NETWORK = env.str("NETWORK")
BLOCK_TIME = env.int("BLOCK_TIME")
REDIS_URL = env.str("REDIS_URL")
INTERVAL = env.int("INTERVAL", 60)
REDIS_EXPIRE_TIME = env.int("REDIS_EXPIRE_TIME", 3600)
