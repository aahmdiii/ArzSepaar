from backend.libs.rabbit import RabbitAdapter


class HookerClient:
    def __init__(self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(url=rabbit_url, queue=queue)

    def publish_hook(self, hook: dict) -> None:
        self.rabbit.publish(hook)
