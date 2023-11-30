from typing_extensions import (
    Self,
)

from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.types import (
    TimedTransaction,
)


class TransporterClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(url=rabbit_url, queue=queue)

    def transfer_transaction(self: Self, transaction: TimedTransaction) -> None:
        self.rabbit.publish(transaction)
