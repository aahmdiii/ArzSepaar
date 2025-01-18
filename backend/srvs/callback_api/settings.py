from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
RABBIT_URL = env.str("RABBIT_URL")
GATEWAY_QUEUE = env.str("GATEWAY_QUEUE")
SUMSUB_WEBHOOK_SECRET = env.str("SUMSUB_WEBHOOK_SECRET")
CHANGELLY_WEBHOOK_SECRET = env.str("CHANGELLY_WEBHOOK_SECRET")
CHANGELLY_PUBLIC_KEY = env.str("CHANGELLY_PUBLIC_KEY")
