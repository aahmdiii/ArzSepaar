from environs import Env
from sun.infrastructures.blockchains.bitcoin import RpcProviders, RestProviders

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
API_KEY = env.str("NOW_NODES_API_KEY")
NETWORK = env.str("NETWORK", "bitcoin")
WITNESS_TYPE = env.str("WITNESS_TYPE", "segwit")
FEE = env.int("FEE", None)
SYMBOL = env.str("SYMBOL", "BTC")
REST_URL = env.str("REST_URL", RestProviders.BTC.value)
RPC_URL = env.str("RPC_URL", RpcProviders.BTC.value)
TATUM_URL = env.str("TATUM_URL", "")
TATUM_API_KEY = env.str("TATUM_API_KEY", "")
