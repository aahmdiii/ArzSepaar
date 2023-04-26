from datetime import datetime

from backend.adapters.blockchain import (
    BlockchainAdapter,
)
from backend.adapters.gateway import (
    AsyncGatewayAdapter,
)
from backend.libs.log import log
from backend.libs.rabbit import (
    RabbitAdapter,
    RabbitConnection,
)
from backend.srvs.blockchain_requestor.settings import (
    BANK_ADDRESS,
    BANK_PRIVATE_KEY,
    BLOCKCHAIN_API_URL,
    BLOCKCHAIN_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    RABBIT_URL,
)
from backend.types import (
    BankTransaction,
    PrivateTransaction,
    Request,
    TimedTransaction,
)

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
    match request["function"]:
        case "send_transaction":
            transaction: PrivateTransaction = request["payload"]
            _transaction = {
                "sender": transaction["sender"],
                "receiver": transaction["receiver"],
                "amount": transaction["amount"],
                "currency": transaction["currency"],
            }
            # TODO: update "send_transaction" method so be compatible with new types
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
        case "send_bank_transaction":
            # TODO: IMPORTANT security issue: we should validate each transaction
            # TODO: do not print private key in logs
            transaction: BankTransaction = request["payload"]

            _transaction = {
                "sender": BANK_ADDRESS,
                "receiver": transaction["receiver"],
                "amount": transaction["amount"],
                "currency": transaction["currency"],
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


if __name__ == "__main__":
    main()
