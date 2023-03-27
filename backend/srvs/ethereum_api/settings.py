from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
RPC_URL = env.str("RPC_URL")
CHAIN_ID = env.int("CHAIN_ID", 1)
REST_URL = env.str("REST_URL")
API_KEY = env.str("API_KEY")
NETWORK = env.str("NETWORK")
