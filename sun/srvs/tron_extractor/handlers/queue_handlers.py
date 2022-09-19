import json

import pika


class RMQHandler:
    def __init__(self, rabbit_mq_url: str, rabbit_mq_queue: str):
        # construct pika client
        parameters = pika.URLParameters(rabbit_mq_url)
        self.connection = pika.BlockingConnection(parameters)
        self.channel = self.connection.channel()

        # construct queue
        self.queue = rabbit_mq_queue
        self.channel.queue_declare(queue=self.queue, durable=True)

    def enqueue_successful_transactions(
        self, transactions: list[dict]
    ) -> None:
        # in case of empty list
        if len(transactions) == 0:
            return

        # send each transaction to queue
        for transaction in transactions:
            self.channel.basic_publish(
                exchange="",
                routing_key=self.queue,
                body=bytes(
                    json.dumps(transaction, ensure_ascii=False), "utf-8"
                ),
            )

    def dispose(self) -> None:
        self.channel.close()
        self.connection.close()
