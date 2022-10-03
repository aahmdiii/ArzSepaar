import pika
from pika.infrastructures.blocking_connection import BlockingChannel
from pika import spec

from .crypto_api_handlers import CryptoAPIHandler
from .transaction_repository import TransactionRepository
import json


class RMQHandler:
    tx_repository: TransactionRepository
    crypto_api_handler: CryptoAPIHandler

    def __init__(self, rabbit_mq_url: str,
                 rabbit_mq_queue: str,
                 crypto_api_handler: CryptoAPIHandler,
                 transaction_repository: TransactionRepository):
        # construct pika client
        parameters = pika.URLParameters(rabbit_mq_url)
        self.connection = pika.BlockingConnection(parameters)
        self.channel = self.connection.channel()

        # construct queue
        self.queue = rabbit_mq_queue
        self.channel.queue_declare(queue=self.queue, durable=True)
        self.crypto_api_handler = crypto_api_handler
        self.tx_repository = transaction_repository

    def consume_successful_transactions(self) -> None:
        def callback(
                channel: BlockingChannel,
                method: spec.Basic.Deliver,
                properties: spec.BasicProperties,
                body: bytes,
        ):
            try:
                string = body.decode('utf-8')
                print(string)
                tx = json.loads(string)
                self.tx_repository.set_active_transactions(tx)
                self.crypto_api_handler.add_transaction(
                    amount=tx["value"],
                    sender=tx["from_address"],
                    receiver=tx["to_address"],
                    transaction_hash=tx["txId"],
                )
                channel.basic_ack(delivery_tag=method.delivery_tag)
            except Exception:
                channel.basic_nack(delivery_tag=method.delivery_tag)

        self.channel.basic_consume(queue=self.queue, on_message_callback=callback)

        print(' [*] Waiting for messages. To exit press CTRL+C')
        try:
            self.channel.start_consuming()
        except KeyboardInterrupt:
            self.dispose()
            print("onDestroy")

    def dispose(self):
        self.channel.close()
        self.connection.close()
