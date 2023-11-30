from environs import (
    Env,
)

env = Env()
env.read_env()

RABBIT_URL = env.str("RABBIT_URL")
QUEUE = env.str("QUEUE")
GATEWAY_REQUESTS_QUEUE = env.str("GATEWAY_REQUESTS_QUEUE")
