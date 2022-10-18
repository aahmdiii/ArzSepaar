from time import sleep

from sun.applications.transporter.settings import (
    RABBIT_URL,
    TRANSFER_QUEUE,
    SEND_QUEUE,
    BANK_QUEUE,
    NATIVE_COIN,
    BLOCKCHAIN_API_URL,
    GATEWAY_URL,
    BANK_PRIVATE_KEY,
    MAX_FEE,
    BANK_ADDRESS,
    HOT_WALLET,
)
from sun.entities import TimedTransaction
from sun.infrastructures.microservices.blockchain import BlockchainAdapter
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.infrastructures.queue.rabbit import RabbitAdapter, RabbitConnection
from sun.interfaces.log import log

blockchain = BlockchainAdapter(api_url=BLOCKCHAIN_API_URL)
gateway = GatewayAdapter(api_url=GATEWAY_URL)
rabbit_connection = RabbitConnection(url=RABBIT_URL)
transfer_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=TRANSFER_QUEUE,
)
send_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=SEND_QUEUE,
)
bank_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=BANK_QUEUE,
)


def transporter(transaction: TimedTransaction):
    gateway.post_transaction(transaction)
    log.info(f"transaction {transaction['hash']} stored in database")

    coin = transaction["coin"]
    if NATIVE_COIN != coin:
        bank_queue.publish(transaction)
        log.info(f"transaction {transaction['hash']} sent to the banker")

    send_queue.publish(transaction)
    log.info(f"transaction {transaction['hash']} sent to the sender")


def sender(transaction: TimedTransaction):
    order = gateway.get_order(
        filter_={
            "address": transaction["receiver"],
        },
    )
    log.info(f"sender: retrieved order {order['address']}")

    sleep(10)  # TODO: remove this

    _transaction = {
        "sender": transaction["receiver"],
        "receiver": HOT_WALLET,
        "amount": transaction["amount"],
        "coin": transaction["coin"],
    }
    private_key = order["private_key"]
    tx_hash = blockchain.send_transaction(
        priv_key=private_key,
        transaction=_transaction,
    )
    log.info(f"sender: sent {tx_hash} to blockchain")


def banker(transaction: TimedTransaction):
    _transaction = {
        "sender": BANK_ADDRESS,
        "receiver": transaction["receiver"],
        "amount": MAX_FEE,
    }
    tx_hash = blockchain.send_transaction(
        priv_key=BANK_PRIVATE_KEY,
        transaction=_transaction,
    )
    log.info(f"banker: sent {tx_hash} to blockchain")


def main():
    transfer_queue.consume(transporter)
    send_queue.consume(sender)
    bank_queue.consume(banker)

    rabbit_connection.start_consuming()


if __name__ == '__main__':
    main()
