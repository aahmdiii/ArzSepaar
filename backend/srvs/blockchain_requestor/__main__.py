from backend.clients.blockchain import (
    BlockchainClient,
)
from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs.log import log
from backend.libs.rabbit import (
    RabbitAdapter,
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
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)
blockchain = BlockchainClient(
    api_url=BLOCKCHAIN_API_URL,
)
rabbit = RabbitAdapter(
    url=RABBIT_URL,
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
            new_transaction = blockchain.get_transaction(result["tx_hash"])[0]

            if transaction["receiver"] == BANK_ADDRESS:
                gateway.create_repay(
                    transaction=new_transaction,
                )
            else:
                gateway.create_transfer_and_repay(
                    transaction=new_transaction,
                )

            log.info(f"Transaction has been send {result['tx_hash']}")
        case "send_binance_transaction":
            transaction: PrivateTransaction = request["payload"]
            _transaction = {
                "sender": transaction["sender"],
                "receiver": transaction["receiver"],
                "amount": transaction["amount"],
                "currency": transaction["currency"],
            }
            result = blockchain.send_transaction(
                priv_key=transaction["private_key"],
                transaction=_transaction,
            )
            new_transaction = blockchain.get_transaction(result["tx_hash"])[0]

            gateway.create_binance_transfer_and_and_exchange(
                transaction=new_transaction,
            )
            log.info(f"Binance transaction has been send {result['tx_hash']}")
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

            new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
            gateway.create_loan_and_transfer(
                transaction=new_transaction,
            )

            log.info(f"Transaction has been send {result['tx_hash']}")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
