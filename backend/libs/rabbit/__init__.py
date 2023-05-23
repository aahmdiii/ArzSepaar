import json
from collections.abc import Callable
from time import sleep

import pika
from pika import spec
from pika.adapters.blocking_connection import (
    BlockingChannel,
    BlockingConnection,
)
from pika.exceptions import AMQPConnectionError

from backend.libs.log import log


class RabbitConnection:
    reconnect_delay: int = 3
    channel: BlockingChannel
    _connection: BlockingConnection

    def __init__(self, url: str) -> None:
        self._connection_parameters = pika.URLParameters(url)

    def connect(self) -> None:
        while True:
            try:
                self._connection = BlockingConnection(self._connection_parameters)
                self.channel = self._connection.channel()
                break
            except AMQPConnectionError:
                log.error("AMQP connection error")
                log.info(f"Reconnect after {self.reconnect_delay} seconds")
                sleep(self.reconnect_delay)

    def start_consuming(self):
        self.channel.start_consuming()


class RabbitAdapter:
    exchange: str = ""

    def __init__(self, connection: RabbitConnection, queue: str) -> None:
        self.connection = connection
        self.connection.connect()

        self.queue = queue

        self.channel.exchange_declare(exchange="dlx", exchange_type="direct")

        self.delay_queue = self.queue + "-delay"
        delay_queue_args = {
            "x-message-ttl": 5000,
            "x-dead-letter-exchange": "amq.direct",
            "x-dead-letter-routing-key": self.queue,
        }
        self.channel.queue_declare(
            queue=self.delay_queue, arguments=delay_queue_args, durable=True,
        )
        self.channel.queue_bind(exchange="dlx", queue=self.delay_queue)

        self.dl_queue = self.queue + "-dl"
        self.channel.queue_declare(queue=self.dl_queue, durable=True)
        self.channel.queue_bind(exchange="dlx", queue=self.dl_queue)

        queue_args = {
            "x-dead-letter-exchange": "dlx",
            "x-dead-letter-routing-key": self.delay_queue,
        }
        self.channel.queue_declare(queue=self.queue, durable=True, arguments=queue_args)
        self.channel.queue_bind(exchange="amq.direct", queue=queue)

    @property
    def channel(self):
        return self.connection.channel

    def publish(self, message: dict) -> None:
        message_str = json.dumps(message)
        message_bytes = message_str.encode(encoding="utf-8")

        while True:
            try:
                self.channel.basic_publish(
                    exchange=self.exchange,
                    routing_key=self.queue,
                    body=message_bytes,
                    properties=pika.BasicProperties(
                        delivery_mode=pika.spec.PERSISTENT_DELIVERY_MODE,
                    ),
                )
                break
            except AMQPConnectionError:
                self.connection.connect()

    def consume(self, callback: Callable[[dict], None]) -> None:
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
                if (
                    properties.headers
                    and (
                        properties.headers.get("x-death") is None
                        or properties.headers.get("x-death")[0].get("count") < 5
                    )
                ):
                    channel.basic_reject(method.delivery_tag, requeue=False)
                else:
                    channel.basic_publish(
                        exchange="dlx",
                        routing_key=self.dl_queue,
                        body=body,
                        properties=pika.BasicProperties(
                            delivery_mode=pika.spec.PERSISTENT_DELIVERY_MODE,
                        ),
                    )
                    channel.basic_ack(delivery_tag=method.delivery_tag)

        while True:
            try:
                self.channel.basic_qos(prefetch_count=1)
                self.channel.basic_consume(
                    queue=self.queue,
                    on_message_callback=_callback,
                    auto_ack=False,
                )
                break
            except AMQPConnectionError:
                self.connection.connect()
