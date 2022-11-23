from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", True)
PORT = env.int("PORT", 80)
TESTNET = env.bool("TESTNET", False)
