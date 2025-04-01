import json
from collections.abc import (
    Callable,
)
from time import (
    sleep,
)

import pika
from pika import (
    spec,
)
from pika.adapters.blocking_connection import (
    BlockingChannel,
    BlockingConnection,
)
from pika.exceptions import (
    AMQPConnectionError,
)
from typing_extensions import (
    Self,
)

from backend.libs.log import (
    log,
)


class RabbitAdapter:
    reconnect_delay: int = 3
    exchange: str = ""
    _declare: bool = False
    _channel: BlockingChannel
    _connection: BlockingConnection
    _queue: str
    _dl_queue: str

    def __init__(self: Self, url: str, queue: str) -> None:
        self._connection_parameters = pika.URLParameters(url)
        self._queue = queue

    def declare(self: Self) -> None:
        self.channel.queue_declare(queue=self._queue, durable=True)

    def connect(self: Self) -> None:
        while True:
            try:
                self._connection = BlockingConnection(
                    self._connection_parameters,
                )
                self._channel = self._connection.channel()

                if not self._declare:
                    self.declare()
                    self._declare = True

                break
            except AMQPConnectionError:
                log.error("AMQP connection error")
                log.info(f"Reconnect after {self.reconnect_delay} seconds")
                sleep(self.reconnect_delay)

    @property
    def channel(self: Self) -> BlockingChannel:
        if not hasattr(self, "_channel"):
            self.connect()

        return self._channel

    def publish(self: Self, message: dict) -> None:
        message_str = json.dumps(message)
        message_bytes = message_str.encode(encoding="utf-8")

        while True:
            try:
                self.channel.basic_publish(
                    exchange=self.exchange,
                    routing_key=self._queue,
                    body=message_bytes,
                    properties=pika.BasicProperties(
                        delivery_mode=pika.spec.PERSISTENT_DELIVERY_MODE,
                    ),
                )
                break
            except AMQPConnectionError:
                self.connect()

    def consume(self: Self, callback: Callable[[dict], None]) -> None:
        def _callback(
            channel: BlockingChannel,
            method: spec.Basic.Deliver,
            properties: spec.BasicProperties,
            body: bytes,
        ):
            body_str = body.decode(encoding="utf-8")
            body_dict = json.loads(body_str)

            try:
                callback(body_dict)
                channel.basic_ack(method.delivery_tag)
            except Exception as e:
                log.error(
                    f"queue={method.routing_key} message={body_str} error={e}",
                )
                retry_count = 0
                if properties.headers:
                    retry_count = properties.headers.get("retry_count", 0)
                max_retries = 3
                retry_delays = [5, 15, 30]

                if retry_count < max_retries:
                    retry_count += 1
                    delay = retry_delays[
                        min(
                            retry_count - 1,
                            len(retry_delays) - 1,
                        )
                    ]

                    log.info(
                        f"Retrying message in {delay} seconds (retry count: {retry_count})...",
                    )

                    updated_headers = (
                        properties.headers.copy() if properties.headers else {}
                    )
                    updated_headers["retry_count"] = retry_count

                    channel.basic_nack(delivery_tag=method.delivery_tag, requeue=False)

                    sleep(delay)

                    channel.basic_publish(
                        exchange="",
                        routing_key=method.routing_key,
                        properties=pika.BasicProperties(
                            delivery_mode=pika.spec.PERSISTENT_DELIVERY_MODE,
                            headers=updated_headers,
                        ),
                        body=body,
                    )

                else:
                    log.info("Max retries reached. Message discarded.")
                    channel.basic_nack(
                        delivery_tag=method.delivery_tag,
                        requeue=False,
                    )

        while True:
            try:
                self.channel.basic_qos(prefetch_count=1)
                self.channel.basic_consume(
                    queue=self._queue,
                    on_message_callback=_callback,
                    auto_ack=False,
                )
                self.channel.start_consuming()
                break
            except AMQPConnectionError:
                self.connect()
