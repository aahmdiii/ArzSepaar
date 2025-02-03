import asyncio

from backend.types import (
    ActiveWallet,
    Block,
)
from typing_extensions import (
    Self,
)

from backend.libs.rabbit import (
    RabbitAdapter,
)


class AsyncExtractorClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )
        self._loop = asyncio.new_event_loop()

    def public_active_wallet(
        self: Self,
        block: Block,
        active_wallets: list[ActiveWallet],
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "block": block,
                    "active_wallets": active_wallets,
                },
            ),
        )
