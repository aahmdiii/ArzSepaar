from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", False)
PORT = env.int("PORT", 80)
BASE_URL = env.str("BASE_URL", "https://api.huobi.pro")
API_KEY = env.str("API_KEY")
API_SECRET = env.str("API_SECRET")
PROXY = env.str("PROXY", None)
HTX_ACCOUNT_ID = env.str("HTX_ACCOUNT_ID")
