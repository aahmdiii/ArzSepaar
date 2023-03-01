from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
API_KEY = env.str("API_KEY")
SECRET_KEY = env.str("SECRET_KEY")

TEST_API_KEY = env.str("TEST_API_KEY", None)
TEST_SECRET_KEY = env.str("TEST_SECRET_KEY", None)

AVAILABLE_CURRENCIES = env.list("AVAILABLE_CURRENCIES", ["BTCUSDT"])
