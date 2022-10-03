from celery import shared_task

from sun.entities import Transaction


@shared_task
def send_transaction_to_gateway(transaction: Transaction):
    print(transaction)


@shared_task
def send_transaction_to_transporter(transaction: Transaction):
    print(transaction)
