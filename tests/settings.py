from environs import Env

env = Env()
env.read_env()

USER_NAME = env.str("USER_NAME")
PASSWORD = env.str("PASSWORD")
GATEWAY_URL = env.str("GATEWAY_URL")
ADDRESS = env.str("ADDRESS", None)
COIN = env.str("COIN", "trx")
TRX_URL = env.str("TRX_URL", None)
TRX_DECIMALS = env.int("TRX_DECIMALS", None)
BSC_URL = env.str("BSC_URL", None)
BSC_DECIMALS = env.int("BSC_DECIMALS", None)
PRIVATE_KEY = env.str("PRIVATE_KEY", None)
