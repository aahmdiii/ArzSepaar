from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
BASE_URL = env.str("BASE_URL")  # https://binance-connector.readthedocs.io/en/latest/getting_started.html#base-url
API_KEY = env.str("API_KEY")
SECRET_KEY = env.str("SECRET_KEY")
PROXY = env.str("PROXY")

AVAILABLE_CURRENCIES = env.list("AVAILABLE_CURRENCIES", ["BTCUSDT"])
