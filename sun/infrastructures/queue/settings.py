from environs import Env

env = Env()
env.read_env()

BROKER_URL = env.str("BROKER_URL")
STORE_QUEUE = env.str("STORE_QUEUE", 'stored-transactions')
TRANSFER_QUEUE = env.str("TRANSFER_QUEUE", 'transferred-transactions')
