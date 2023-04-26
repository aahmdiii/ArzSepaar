from backend.libs.rabbit import RabbitAdapter, RabbitConnection


class HookerAdapter:
    def __init__(self, rabbit_url: str, queue: str) -> None:
        rabbit_connection = RabbitConnection(rabbit_url)
        self.rabbit = RabbitAdapter(rabbit_connection, queue)

    def publish_hook(self, hook: dict) -> None:
        self.rabbit.publish(hook)
