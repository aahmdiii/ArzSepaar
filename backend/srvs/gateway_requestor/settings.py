from environs import (
    Env,
)

env = Env()
env.read_env()

GATEWAY_URL = env.str("GATEWAY_URL")
RABBIT_URL = env.str("RABBIT_URL")
QUEUE = env.str("QUEUE")
