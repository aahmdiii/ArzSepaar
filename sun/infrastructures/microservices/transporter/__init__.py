from sun.entities import TimedTransaction
from sun.infrastructures.queue.rabbit import RabbitAdapter, RabbitConnection


class TransporterAdapter:
    def __init__(self, rabbit_url: str, queue: str):
        rabbit_connection = RabbitConnection(rabbit_url)
        self.rabbit = RabbitAdapter(rabbit_connection, queue)

    def transfer_transaction(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(transaction)
