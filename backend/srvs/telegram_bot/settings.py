from environs import (
    Env,
)

env = Env()
env.read_env()

RABBIT_URL = env.str("RABBIT_URL")
GATEWAY_REQUESTS_QUEUE = env.str("GATEWAY_REQUESTS_QUEUE")
TELEGRAM_BOT_TOKEN = env.str("TELEGRAM_BOT_TOKEN")
