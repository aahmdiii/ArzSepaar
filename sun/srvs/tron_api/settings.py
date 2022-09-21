from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
TRON_API_KEY = env.str("TRON_API_KEY")
NETWORK = env.str("NETWORK")
