from celery import Celery

from sun.entities import Transaction
from sun.infrastructures.queue.settings import BROKER_URL

app = Celery('tasks', broker=BROKER_URL)


@app.task
def _transfer_transaction(transaction: Transaction):
    print(transaction)


def transfer_transaction(queue: str, transaction: Transaction) -> None:
    _transfer_transaction.apply_async(
        (transaction,),
        queue=queue,
        ignore_result=True,
    )
