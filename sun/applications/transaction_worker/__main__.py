from celery import Celery

from sun.applications.transaction_worker.settings import (
    BROKER_URL,
    STORE_QUEUE,
    TRANSFER_QUEUE,
)
from sun.entities import Transaction

app = Celery('transactions', broker=BROKER_URL)
app.conf.task_routes = {
    'sun.applications.transaction_worker.__main__.store_transaction': {
        'queue': STORE_QUEUE,
    },
    'sun.applications.transaction_worker.__main__.transfer_transaction': {
        'queue': TRANSFER_QUEUE,
    },
}


@app.task
def store_transaction(transaction: Transaction):
    print(transaction)


@app.task
def transfer_transaction(transaction: Transaction):
    print(transaction)


if __name__ == '__main__':
    app.worker_main([
        "--app",
        "sun.applications.transaction_worker.__main__",
        'worker',
        '--queues',
        f'{STORE_QUEUE},{TRANSFER_QUEUE}',
    ])
