from environs import Env

env = Env()
env.read_env()

DEBUG = env.bool("DEBUG", False)
PORT = env.int("PORT", 80)
BASE_URL = env.str("CRYSTAL_BASE_URL", "https://apiexpert.crystalblockchain.com")
API_KEY = env.str("CRYSTAL_API_KEY")
GATEWAY_URL = env.str("GATEWAY_URL", "http://gateway-private")
