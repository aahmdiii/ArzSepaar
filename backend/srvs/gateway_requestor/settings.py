from environs import (
    Env,
)

env = Env()
env.read_env()

GATEWAY_URL = env.str("GATEWAY_URL")
RABBIT_URL = env.str("RABBIT_URL")
QUEUE = env.str("QUEUE")
CRYSTAL_RISK_DECIMAL = env.int("CRYSTAL_RISK_DECIMAL", 10000)
