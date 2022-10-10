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

from sun.interfaces.log import log


class RabbitConnection:
    reconnect_delay: int = 3
    _connection: BlockingConnection

    def __init__(self, url: str):
        self._connection_parameters = pika.URLParameters(url)

    def connect(self) -> None:
        while True:
            try:
                self._connection = BlockingConnection(self._connection_parameters)
                break
            except AMQPConnectionError:
                log.error("AMQP connection error")
                log.info(f"Reconnect after {self.reconnect_delay} seconds")
                sleep(self.reconnect_delay)

    def get_channel(self):
        return self._connection.channel()


class RabbitAdapter:
    channel: BlockingChannel
    exchange: str = ''

    def __init__(self, connection: RabbitConnection, queue: str):
        self.connection = connection
        self.connect()  # Side effect: assign "self.channel"

        self.queue = queue
        self.channel.queue_declare(queue=self.queue, durable=True)

    def connect(self):
        self.connection.connect()
        self.channel = self.connection.get_channel()

    def publish(self, message: dict) -> None:
        message_str = json.dumps(message)
        message_bytes = message_str.encode(encoding='utf-8')

        while True:
            try:
                self.channel.basic_publish(
                    exchange=self.exchange,
                    routing_key=self.queue,
                    body=message_bytes,
                )
                break
            except AMQPConnectionError:
                self.connect()

    def consume(self, callback: Callable[[dict], None]) -> None:
        def _callback(
            channel: BlockingChannel,
            method: spec.Basic.Deliver,
            properties: spec.BasicProperties,
            body: bytes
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
                self.connect()

    def start_consuming(self):
        self.channel.start_consuming()
