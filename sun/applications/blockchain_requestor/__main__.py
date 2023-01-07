from datetime import datetime

from sun.applications.blockchain_requestor.settings import (
    RABBIT_URL,
    GATEWAY_REQUESTS_QUEUE,
    BLOCKCHAIN_REQUESTS_QUEUE,
    BLOCKCHAIN_API_URL,
    BANK_PRIVATE_KEY,
    BANK_ADDRESS,
)
from sun.entities import (
    PrivateTransaction,
    Request,
    BankTransaction,
    TimedTransaction,
)
from sun.infrastructures.microservices.blockchain import (
    BlockchainAdapter,
)
from sun.infrastructures.microservices.gateway import (
    AsyncGatewayAdapter,
)
from sun.infrastructures.queue.rabbit import (
    RabbitAdapter,
    RabbitConnection,
)
from sun.interfaces.log import log

gateway = AsyncGatewayAdapter(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)
blockchain = BlockchainAdapter(
    api_url=BLOCKCHAIN_API_URL,
)
rabbit_connection = RabbitConnection(
    url=RABBIT_URL,
)
rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=BLOCKCHAIN_REQUESTS_QUEUE,
)


def callback(request: Request):
    match request['function']:
        case 'send_transaction':
            transaction: PrivateTransaction = request["payload"]
            _transaction = {
                "sender": transaction["sender"],
                "receiver": transaction["receiver"],
                "amount": transaction["amount"],
                "coin": transaction["coin"],
            }
            # TODO: update "send_transaction" method so be compatible with new entities
            result = blockchain.send_transaction(
                priv_key=transaction["private_key"],
                transaction=_transaction,
            )

            new_transaction: TimedTransaction = _transaction | {
                "hash": result["tx_hash"],
                "time": datetime.now().timestamp(),
            }

            if transaction["receiver"] == BANK_ADDRESS:
                gateway.create_repay(
                    transaction=new_transaction,
                )
            else:
                gateway.create_transfer_and_repay(
                    transaction=new_transaction,
                )

            log.info(f"Transaction has been send {result['tx_hash']}")
        case 'send_bank_transaction':
            # TODO: IMPORTANT security issue: we should validate each transaction
            # TODO: do not print private key in logs
            transaction: BankTransaction = request["payload"]

            _transaction = {
                "sender": BANK_ADDRESS,
                "receiver": transaction["receiver"],
                "amount": transaction["amount"],
                "coin": transaction["coin"],
            }
            result = blockchain.send_transaction(
                priv_key=BANK_PRIVATE_KEY,
                transaction=_transaction,
            )

            new_transaction = _transaction | {
                "hash": result["tx_hash"],
                "time": datetime.now().timestamp(),
            }
            gateway.create_loan_and_transfer(
                transaction=new_transaction,
            )

            log.info(f"Transaction has been send {result['tx_hash']}")


def main():
    rabbit.consume(callback=callback)
    rabbit_connection.start_consuming()


if __name__ == '__main__':
    main()
