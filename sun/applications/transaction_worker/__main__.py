from celery import Celery

from sun.applications.transaction_worker.settings import BROKER_URL, TASK_ROUTES
from sun.entities import Transaction

app = Celery('transactions', broker=BROKER_URL)
app.conf.task_routes = TASK_ROUTES


@app.task
def store_transaction(transaction: Transaction):
    print(transaction)


@app.task
def transfer_transaction(transaction: Transaction):
    print(transaction)


if __name__ == '__main__':
    app.worker_main(['worker'])
