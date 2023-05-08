from backend.libs.rabbit import RabbitAdapter, RabbitConnection
from backend.types import ActiveWallet, Block


class AsyncExtractorAdapter:
    def __init__(self, rabbit_url: str, queue: str) -> None:
        rabbit_connection = RabbitConnection(url=rabbit_url)
        self.rabbit = RabbitAdapter(
            connection=rabbit_connection,
            queue=queue,
        )

    def public_active_wallet(
        self, block: Block, active_wallets: list[ActiveWallet],
    ) -> None:
        self.rabbit.publish(
            {
                "block": block,
                "active_wallets": active_wallets,
            },
        )
