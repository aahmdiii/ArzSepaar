from environs import Env

env = Env()
env.read_env()

RABBIT_URL = env.str("RABBIT_URL")
QUEUE = env.str("QUEUE")
