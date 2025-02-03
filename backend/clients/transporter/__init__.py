import asyncio

from backend.types import (
    TimedTransaction,
)
from typing_extensions import (
    Self,
)

from backend.libs.rabbit import (
    RabbitAdapter,
)


class TransporterClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(url=rabbit_url, queue=queue)
        self._loop = asyncio.new_event_loop()

    def transfer_transaction(self: Self, transaction: TimedTransaction) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(transaction),
        )
