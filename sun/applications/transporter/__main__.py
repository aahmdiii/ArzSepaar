from sun.applications.transporter.settings import (
    RABBIT_URL,
    TRANSFER_QUEUE,
    SEND_QUEUE,
    BANK_QUEUE,
)
from sun.entities import Transaction
from sun.infrastructures.queue.rabbit import RabbitAdapter, RabbitConnection

rabbit_connection = RabbitConnection(url=RABBIT_URL)
transfer_rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=TRANSFER_QUEUE,
)
send_rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=SEND_QUEUE,
)
bank_rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=BANK_QUEUE,
)


def transporter(transaction: Transaction):
    print(transaction)


def banker(transaction: Transaction):
    print(transaction)


def sender(transaction: Transaction):
    print(transaction)


def main():
    transfer_rabbit.consume(transporter)
    send_rabbit.consume(banker)
    bank_rabbit.consume(sender)

    rabbit_connection.start_consuming()


if __name__ == '__main__':
    main()
