from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
API_KEY = env.str("NOW_NODES_API_KEY")
NETWORK = env.str("NETWORK", "bitcoin")
WITNESS_TYPE = env.str("WITNESS_TYPE", "segwit")
