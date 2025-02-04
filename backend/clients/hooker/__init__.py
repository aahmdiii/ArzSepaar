from typing_extensions import (
    Self,
)

from backend.libs.rabbit import (
    RabbitAdapter,
)


class HookerClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(url=rabbit_url, queue=queue)

    async def publish_hook(self: Self, hook: dict) -> None:
        await self.rabbit.publish(hook)
