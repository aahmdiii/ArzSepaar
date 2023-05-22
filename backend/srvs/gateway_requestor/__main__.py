from backend.adapters.gateway import GatewayAdapter
from backend.libs.log import log
from backend.libs.networks.http import HTTPError
from backend.libs.rabbit import RabbitAdapter, RabbitConnection
from backend.srvs.gateway_requestor.settings import (
    GATEWAY_URL,
    QUEUE,
    RABBIT_URL,
)
from backend.types import HeightTransaction, Request

gateway = GatewayAdapter(api_url=GATEWAY_URL)
rabbit_connection = RabbitConnection(url=RABBIT_URL)
rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=QUEUE,
)


def callback(request: Request):
    # TODO: deposit with this transaction hash already exists
    transaction: HeightTransaction = request["payload"]
    match request["function"]:
        case "create_deposit_and_transfer_or_loan":
            try:
                deposit = gateway.create_deposit(transaction)
                log.info(f"create deposit f{deposit}")

                gateway.transfer_or_loan(deposit["payment"])
                log.info(f"transfer or loan payment {deposit['payment']}")
                log.info(f"{request['function']}: hash={transaction['hash']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                if "transaction is dust" in e.strerror:
                    log.warning(f"transaction is dust {transaction}")
                    return
                if "this payment already have deposit" in e.strerror:
                    log.warning(f"this payment already have deposit {transaction}")
                    return
                raise e
        case "create_transfer_and_repay":
            try:
                transfer = gateway.create_transfer(transaction)
                log.info(f"create transfer f{transfer}")

                gateway.repay(transfer["payment"])
                log.info(f"repay payment {transfer['payment']}")
                log.info(f"{request['function']}: hash={transaction['hash']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                raise e
        case "create_loan_and_transfer":
            try:
                loan = gateway.create_loan(transaction)
                log.info(f"create loan f{loan}")

                gateway.transfer(loan["payment"])
                log.info(f"transfer payment {loan['payment']}")
                log.info(f"{request['function']}: hash={transaction['hash']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                raise e
        case "create_repay":
            gateway.create_repay(transaction)
            log.info(f"{request['function']}: hash={transaction['hash']}")
        case "create_block":
            blocks = request["payload"]
            for block in blocks:
                gateway.create_block(block)
                log.info(f"{request['function']}: height={block['height']}")


def main():
    rabbit.consume(callback=callback)
    rabbit_connection.start_consuming()


if __name__ == "__main__":
    main()
