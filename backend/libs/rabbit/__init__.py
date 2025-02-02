import asyncio
import json
from typing import (
    Any,
    Self,
)

import aio_pika
from aio_pika import (
    abc,
    connect_robust,
    exceptions,
)

from backend.libs.log import (
    log,
)


class RabbitAdapter:
    reconnect_delay: int = 3
    exchange: str = ""
    _declare: bool = False
    _channel: abc.AbstractRobustChannel
    _connection: abc.AbstractRobustConnection
    _queue: str
    _dl_queue: str

    def __init__(self: Self, url: str, queue: str) -> None:
        self._url = url
        self._queue = queue

    async def declare(self: Self) -> None:
        exchange = await self._channel.declare_exchange(
            "dlx",
            aio_pika.ExchangeType.DIRECT,
            durable=True,
        )

        delay_queue = self._queue + "-delay"
        delay_queue_args = {
            "x-message-ttl": 5000,
            "x-dead-letter-exchange": "amq.direct",
            "x-dead-letter-routing-key": self._queue,
        }
        delay_queue = await self._channel.declare_queue(
            delay_queue,
            durable=True,
            arguments=delay_queue_args,
        )
        await delay_queue.bind(exchange, routing_key=delay_queue.name)

        self._dl_queue = self._queue + "-dl"
        dl_queue = await self._channel.declare_queue(self._dl_queue, durable=True)
        await dl_queue.bind(exchange, routing_key=self._dl_queue)

        queue_args = {
            "x-dead-letter-exchange": "dlx",
            "x-dead-letter-routing-key": delay_queue.name,
        }
        queue = await self._channel.declare_queue(
            self._queue,
            durable=True,
            arguments=queue_args,
        )
        await queue.bind(exchange, routing_key=self._queue)

    async def connect(self: Self) -> None:
        while True:
            try:
                self._connection = await connect_robust(self._url)
                self._channel = await self._connection.channel()

                if not self._declare:
                    await self.declare()
                    self._declare = True

                break
            except exceptions.AMQPConnectionError:
                log.error("AMQP connection error")
                log.info(f"Reconnect after {self.reconnect_delay} seconds")
                await asyncio.sleep(self.reconnect_delay)

    @property
    async def channel(self: Self) -> abc.AbstractRobustChannel:
        if (
            not hasattr(self, "_channel")
            or self._channel is None
            or self._channel.is_closed
        ):
            await self.connect()

        return self._channel

    async def publish(self: Self, message: dict) -> None:
        message_str = json.dumps(message)
        message_bytes = aio_pika.Message(body=message_str.encode())

        channel: abc.AbstractRobustChannel = await self.channel  # Get the channel
        await channel.default_exchange.publish(
            message_bytes,
            routing_key=self._queue,
        )

    async def consume(self: Self, callback: Any) -> None:
        async def _callback(
            message: abc.AbstractIncomingMessage,
        ):
            async with message.process():  # Important: use async context manager for message acknowledgment
                body_str = message.body.decode(encoding="utf-8")
                body_dict = json.loads(body_str)

                try:
                    await callback(body_dict)
                except Exception as e:
                    log.error(
                        f"queue={message.routing_key} message={body_str} error={e}",
                    )
                    headers = message.headers or {}
                    death_info = headers.get("x-death")
                    if death_info is None or (
                        isinstance(death_info, list) and death_info[0].get("count") < 5
                    ):
                        log.info("Message sent to delay queue")
                        await message.nack(requeue=False)
                    else:
                        log.info("Message sent to dead queue")
                        _channel: abc.AbstractRobustChannel = await self.channel
                        await _channel.default_exchange.publish(
                            message,
                            routing_key=self._dl_queue,
                        )
                        await message.ack()

        while True:
            try:
                channel: abc.AbstractRobustChannel = await self.channel
                await channel.set_qos(prefetch_count=1)
                queue = await channel.get_queue(
                    self._queue,
                )  # Declare the queue before consuming
                await queue.consume(_callback)

                # Keep the consumer running.  Use asyncio.Future or asyncio.Event to stop it gracefully.
                await asyncio.Future()  # This will block indefinitely. Replace with proper stop mechanism.
                break  # Break the loop if the consumer stops.

            except exceptions.AMQPConnectionError:
                await self.connect()
