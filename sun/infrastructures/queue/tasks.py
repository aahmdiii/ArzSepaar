from celery import Celery

from sun.entities import Transaction
from sun.infrastructures.queue.settings import BROKER_URL, STORE_QUEUE, TRANSFER_QUEUE

app = Celery('tasks', broker=BROKER_URL)
app.conf.task_routes = {
    'sun.infrastructures.queue.tasks._store_transaction': {
        'queue': STORE_QUEUE,
    },
    'sun.infrastructures.queue.tasks._transfer_transaction': {
        'queue': TRANSFER_QUEUE,
    },
}


@app.task
def _store_transaction(transaction: Transaction):
    print(transaction)


@app.task
def _transfer_transaction(transaction: Transaction):
    print(transaction)


def store_transaction(transaction: Transaction) -> None:
    _store_transaction.delay(transaction)


def transfer_transaction(transaction: Transaction) -> None:
    _transfer_transaction.delay(transaction)
