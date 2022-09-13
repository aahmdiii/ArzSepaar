import pika
import json

from pika.exceptions import AMQPConnectionError


class RMQHandler:
    def __init__(self, rabbit_mq_url: str, rabbit_mq_queue: str):
        """
        Construct Rabbit Message Queue Handler
        :param rabbit_mq_url: amqp url: amqp://username:password@host:port/virtual_host?key=value&key=value
        :param rabbit_mq_queue: queue title
        """
        # construct pika client
        parameters = pika.URLParameters(rabbit_mq_url)
        self.rabbit_mq_url = rabbit_mq_url
        self.connection = pika.BlockingConnection(parameters)
        self.channel = self.connection.channel()

        # construct queue
        self.queue = rabbit_mq_queue
        self.channel.queue_declare(queue=self.queue, durable=True)

    def enqueue_successful_transactions(self, transactions: list[dict]) -> None:
        """
        Enqueue wallet address to rabbitmq
        :param transactions: transactions to be enqueued to rabbit queue
        :return: None
        """

        # in case of empty list
        if len(transactions) == 0:
            return

        # send each transaction to queue
        for transaction in transactions:
            while True:
                try:
                    self.channel.basic_publish(
                        exchange="",
                        routing_key=self.queue,
                        body=bytes(json.dumps(transaction, ensure_ascii=False), 'utf-8')
                    )
                    break
                except AMQPConnectionError as e:
                    self.reconnect()
                    print(e)


    def reconnect(self):
        parameters = pika.URLParameters(self.rabbit_mq_url)
        self.connection = pika.BlockingConnection(parameters)
        self.channel = self.connection.channel()

        self.channel.queue_declare(queue=self.queue, durable=True)

    def dispose(self):
        self.channel.close()
        self.connection.close()
