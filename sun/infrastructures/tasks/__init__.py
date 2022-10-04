from celery import current_app
from celery import shared_task

from sun.entities import Transaction

default_config = 'sun.infrastructures.tasks.config'
current_app.config_from_object(default_config)


@shared_task
def send_transaction_to_gateway(transaction: Transaction):
    print(transaction)


@shared_task
def send_transaction_to_transporter(transaction: Transaction):
    print(transaction)
