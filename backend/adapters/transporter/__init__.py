from backend.libs.rabbit import RabbitAdapter, RabbitConnection
from backend.types import TimedTransaction


class TransporterAdapter:
    def __init__(self, rabbit_url: str, queue: str) -> None:
        rabbit_connection = RabbitConnection(rabbit_url)
        self.rabbit = RabbitAdapter(rabbit_connection, queue)

    def transfer_transaction(self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(transaction)
