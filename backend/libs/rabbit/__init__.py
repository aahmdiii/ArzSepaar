import json
from time import sleep
from typing import Callable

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

    def __init__(self, url: str):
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

    def __init__(self, connection: RabbitConnection, queue: str):
        self.connection = connection
        self.connection.connect()

        self.queue = queue
        self.channel.queue_declare(queue=self.queue, durable=True)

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
                channel.basic_reject(method.delivery_tag)

        while True:
            try:
                self.channel.basic_consume(
                    queue=self.queue,
                    on_message_callback=_callback,
                    auto_ack=False,
                )
                break
            except AMQPConnectionError:
                self.connection.connect()
