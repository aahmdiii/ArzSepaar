from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", False)
PORT = env.int("PORT", 80)
BASE_URL = env.str("BASE_URL", "https://fiat-api.changelly.com")
PUBLIC_KEY = env.str("PUBLIC_KEY")
PRIVATE_KEY = env.str("PRIVATE_KEY")
PROXY = env.str("PROXY", None)
