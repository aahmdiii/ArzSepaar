from environs import (
    Env,
)

env = Env()
env.read_env()

GATEWAY_URL = env.str("GATEWAY_URL")
INTERVAL = env.int("INTERVAL",60)
