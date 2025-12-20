from environs import (
    Env,
)

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
RPC_URL = env.str("RPC_URL", None)
CHAIN_ID = env.int("CHAIN_ID", 1)
REST_URL = env.str("REST_URL", None)
API_KEY = env.str("API_KEY", None)
NETWORK = env.str("NETWORK")
FEE_WALLET = env.str("FEE_WALLET", "0x595BA9f39e458f3d15420c80D8A52788F485d83d")
WITNESS_TYPE = env.str("WITNESS_TYPE", "segwit")
FEE = env.int("FEE", None)
SYMBOL = env.str("SYMBOL", "BTC")
BLOCKCHAIN_NETWORK = env.str("BLOCKCHAIN_NETWORK", None)
ENCRYPTION_SECRET = env.str("ENCRYPTION_SECRET", None)
TON_TOLERANCE = env.int("TON_TOLERANCE", 1914005)
NETWORK_TYPE = env.str("NETWORK_TYPE", "mainnet")
