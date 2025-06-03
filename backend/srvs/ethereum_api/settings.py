from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
RPC_URL_1 = env.str("RPC_URL_1")
RPC_URL_2 = env.str("RPC_URL_2")
CHAIN_ID = env.int("CHAIN_ID", 1)
REST_URL = env.str("REST_URL", None)
API_KEY = env.str("API_KEY", None)
NETWORK = env.str("NETWORK")
FEE_WALLET = env.str("FEE_WALLET", "0x595BA9f39e458f3d15420c80D8A52788F485d83d")
ENCRYPTION_SECRET = env.str("ENCRYPTION_SECRET", None)
