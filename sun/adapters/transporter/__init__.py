from sun.types import TimedTransaction
from sun.libs.rabbit import RabbitAdapter, RabbitConnection


class TransporterAdapter:
    def __init__(self, rabbit_url: str, queue: str):
        rabbit_connection = RabbitConnection(rabbit_url)
        self.rabbit = RabbitAdapter(rabbit_connection, queue)

    def transfer_transaction(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(transaction)
