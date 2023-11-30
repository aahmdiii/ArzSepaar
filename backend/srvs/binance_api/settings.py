from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", False)
PORT = env.int("PORT", 80)
BASE_URL = env.str("BASE_URL", "https://api.binance.com")
API_KEY = env.str("API_KEY")
SECRET_KEY = env.str("SECRET_KEY")
PROXY = env.str("PROXY", None)

AVAILABLE_CURRENCIES = env.list("AVAILABLE_CURRENCIES", ["BTCUSDT"])
