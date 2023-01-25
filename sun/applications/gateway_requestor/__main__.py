from sun.applications.gateway_requestor.settings import (
    RABBIT_URL,
    QUEUE,
    GATEWAY_URL,
)
from sun.entities import Request, TimedTransaction
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.infrastructures.networks.http import HTTPError
from sun.infrastructures.queue.rabbit import RabbitAdapter, RabbitConnection
from sun.interfaces.log import log

gateway = GatewayAdapter(api_url=GATEWAY_URL)
rabbit_connection = RabbitConnection(url=RABBIT_URL)
rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=QUEUE,
)


def callback(request: Request):
    # TODO: deposit with this transaction hash already exists
    transaction: TimedTransaction = request["payload"]
    match request['function']:
        case 'create_deposit_and_transfer_or_loan':
            try:
                deposit = gateway.create_deposit(transaction)
                gateway.transfer_or_loan(deposit["payment"])
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warn(f"transaction already exists {transaction}")
                    return
                if "transaction is dust" in e.strerror:
                    log.warn(f"transaction is dust {transaction}")
                    return
                raise e
        case 'create_transfer_and_repay':
            try:
                transfer = gateway.create_transfer(transaction)
                gateway.repay(transfer["payment"])
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warn(f"transaction already exists {transaction}")
                    return
                raise e
        case 'create_loan_and_transfer':
            try:
                loan = gateway.create_loan(transaction)
                gateway.transfer(loan["payment"])
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warn(f"transaction already exists {transaction}")
                    return
                raise e
        case 'create_repay':
            gateway.create_repay(transaction)

    log.info(f"{request['function']}: hash={transaction['hash']}")


def main():
    rabbit.consume(callback=callback)
    rabbit_connection.start_consuming()


if __name__ == '__main__':
    main()
