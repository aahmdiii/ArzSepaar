from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
RABBIT_URL = env.str("RABBIT_URL")
GATEWAY_REQUESTS_QUEUE = env.str("GATEWAY_REQUESTS_QUEUE")
WEBHOOK_SECRET = env.str("WEBHOOK_SECRET")
