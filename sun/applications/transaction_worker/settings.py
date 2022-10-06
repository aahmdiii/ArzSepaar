from environs import Env

env = Env()
env.read_env()

BROKER_URL = env.str("BROKER_URL")
TASK_ROUTES = {
    'sun.applications.transaction_worker.store_transaction': {
        'queue': env.str("STORE_QUEUE", 'stored-transactions'),
    },
    'sun.applications.transaction_worker.transfer_transaction': {
        'queue': env.str("TRANSFER_QUEUE", 'transferred-transactions'),
    },
}
