from environs import (
    Env,
)

env = Env()
env.read_env()

HTX_API_URL = env.str("HTX_API_URL")
RABBIT_URL = env.str("RABBIT_URL")
HTX_REQUESTS_QUEUE = env.str("HTX_REQUESTS_QUEUE")
GATEWAY_REQUESTS_QUEUE = env.str("GATEWAY_REQUESTS_QUEUE")
VERIFY_DELAY = env.int("VERIFY_DELAY", 150)
ORDER_DELAY = env.int("ORDER_DELAY", 60)
WITHDRAW_DELAY = env.int("WITHDRAW_DELAY", 30)
