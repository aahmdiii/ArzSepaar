from datetime import datetime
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
    gateway.post_deposit(transaction)
    log.info(f"transaction {transaction['hash']} stored in database")


def sender(transaction: TimedTransaction):
    order = gateway.get_order(
        filter_={
            "address": transaction["receiver"],
        },
    )
    log.info(f"sender: retrieved order {order['address']}")

    sleep(60)  # TODO: remove this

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
    transfer_tx: TimedTransaction = _transaction | {
        "hash": tx_hash["tx_hash"],
        # TODO: Read real transaction information
        "time": datetime.utcnow().timestamp(),
    }
    gateway.post_transfer(transfer_tx)

    # return remain native coin to BANK
    sleep(20)
    left_over_balance = blockchain.get_balance(transaction["receiver"])
    if left_over_balance > 0:
        _left_over_transaction = {
            "sender": transaction["receiver"],
            "receiver": BANK_ADDRESS,
            "amount": left_over_balance,
        }
        left_over_tx_hash = blockchain.send_transaction(
            priv_key=private_key,
            transaction=_left_over_transaction,
        )
        log.info(f"sender: return remain fee to bank with {left_over_tx_hash}")


def banker(transaction: TimedTransaction):
    _transaction = {
        "sender": BANK_ADDRESS,
        "receiver": transaction["receiver"],
        "amount": MAX_FEE,
    }

    if NATIVE_COIN == transaction["coin"]:
        return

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
