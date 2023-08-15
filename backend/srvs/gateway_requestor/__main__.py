from backend.clients.gateway import GatewayClient
from backend.libs.log import log
from backend.libs.networks.http import HTTPError
from backend.libs.rabbit import RabbitAdapter
from backend.srvs.gateway_requestor.settings import (
    GATEWAY_URL,
    QUEUE,
    RABBIT_URL,
)
from backend.types import HeightTransaction, Request, WithdrawalTxHash

gateway = GatewayClient(api_url=GATEWAY_URL)
rabbit = RabbitAdapter(
    url=RABBIT_URL,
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
        case "create_transfer_and_convert_and_repay":
            try:
                data = request["payload"]
                transfer = gateway.create_transfer(data)
                log.info(f"create transfer f{transfer}")

                gateway.repay(transfer["payment"])
                log.info(f"repay payment {transfer['payment']}")

                gateway.convert(
                    conversion_id=data["conversion_id"],
                    transfer_id=transfer["id"],
                )
                log.info(f"convert payment {transfer['payment']}")
                log.info(f"{request['function']}: hash={transaction['hash']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                raise e
        case "update_convert_and_withdraw_from_binance":
            try:
                convert_data = request["payload"]
                gateway.update_converted(convert_data)
                log.info("successfully updated convert flag")

                gateway.binance_withdraw(convert_data["conversion_id"])
                log.info(f"{request['function']}: hash={transaction['hash']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                raise e
        case "create_block":
            blocks = request["payload"]
            for block in blocks:
                gateway.create_block(block)
                log.info(f"{request['function']}: height={block['height']}")
        case "transfer_asset":
            details = request["payload"]
            gateway.transfer_asset(network_id=details["network_id"], amount=details["amount"])
            log.info(f"{request['function']}: details={details['amount']} -> {details['network_id']}")
        case "update_withdrawal_tx_hash":
            details: WithdrawalTxHash = request["payload"]
            gateway.update_withdrawal_tx_hash(
                withdrawal_id=details["withdrawal_id"],
                transaction_hash=details["transaction_hash"],
            )
            log.info(f"{request['function']}: withdraw:{details['withdrawal_id']} - {details['transaction_hash']}")
        case "update_conversion_binance_withdraw_id_and_verify_withdraw":
            payload = request["payload"]
            gateway.update_binance_withdraw_id_and_verify(payload)
        case "create_binance_withdraw":
            transaction = request["payload"]
            gateway.create_binance_withdraw(transaction)
            log.info(f"create_binance_withdraw {transaction}")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
