from environs import Env

env = Env()
env.read_env()

BROKER_URL = env.str("BROKER_URL")
