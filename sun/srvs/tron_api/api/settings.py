from environs import Env

env = Env()
env.read_env()

TRON_API_KEY = env.str("TRON_API_KEY")
DEBUG = env.bool("DEBUG", True)
DATE_TIME_FORMAT = "%Y-%m-%d %H:%M:%S"
NETWORK = env.str("NETWORK")
