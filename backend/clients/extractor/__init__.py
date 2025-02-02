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

    async def public_active_wallet(
        self: Self,
        block: Block,
        active_wallets: list[ActiveWallet],
    ) -> None:
        await self.rabbit.publish(
            {
                "block": block,
                "active_wallets": active_wallets,
            },
        )
