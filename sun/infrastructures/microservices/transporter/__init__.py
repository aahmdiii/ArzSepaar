from sun.entities import Transaction
from sun.infrastructures.queue.rabbit import RabbitAdapter


class TransporterAdapter:
    def __init__(self, rabbit_url: str, queue: str):
        self.rabbit = RabbitAdapter(rabbit_url, queue)

    def transfer_transaction(self, transaction: Transaction) -> None:
        self.rabbit.publish(transaction)
