from backend.clients.gateway import GatewayClient
from backend.libs.log import log
from backend.libs.networks.http import HTTPError
from backend.libs.rabbit import RabbitAdapter
from backend.srvs.gateway_requestor.settings import (
    GATEWAY_URL,
    QUEUE,
    RABBIT_URL,
)
from backend.types import (
    ConfirmTransferAssetBankDeposit,
    HeightTransaction,
    Request,
    TransferAssetBankDeposit,
    WithdrawalTxHash,
)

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
                log.info(f"{request['function']}")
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

        case "bank_deposit_binance_withdraw":
            details: TransferAssetBankDeposit = request["payload"]
            gateway.bank_deposit_binance_withdraw(bank_deposit_id=details["bank_deposit_id"], amount=details["amount"])
            log.info(f"{request['function']}: {details['amount']} -> bank deposit:{details['bank_deposit_id']}")

        case "bank_deposit_verify_withdraw":
            details: ConfirmTransferAssetBankDeposit = request["payload"]
            gateway.bank_deposit_verify_withdraw(
                bank_deposit_id=details["bank_deposit_id"],
                binance_withdraw_id=details["binance_withdraw_id"],
            )
            log.info(
                f"{request['function']}: "
                f"{details['binance_withdraw_id']} -> bank deposit:{details['bank_deposit_id']}",
            )

        case "create_bank_deposit_withdraw_transaction":
            data = request["payload"]
            bank_deposit_id = data.pop("bank_deposit_id")
            gateway.create_bank_deposit_withdraw_transaction(bank_deposit_id=bank_deposit_id, transaction=data)
            log.info(f"create_binance_withdraw {transaction}")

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
        case "create_conversion_transfer_and_convert":
            try:
                data = request["payload"]
                transfer = gateway.create_conversion_transfer(data)
                log.info(f"create conversion transfer {transfer}")

                gateway.convert(
                    conversion_id=data["conversion_id"],
                    transfer_id=transfer["id"],
                )
                log.info(f"transfer conversion {data['conversion_id']}")
                log.info(f"{request['function']}: hash={transaction['hash']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                raise e
        case "update_kyc_state":
            details = request["payload"]
            gateway.update_kyc_state(details)
            log.info(f"update kyc state {details}")
        case "create_hook":
            details = request["payload"]
            gateway.create_hook(details)
            log.info(f"webhook history added. {details}")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
