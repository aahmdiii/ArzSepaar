from backend.clients.gateway import (
    GatewayClient,
)
from backend.libs.log import (
    log,
)
from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)

from backend.srvs.gateway_requestor.settings import (
    CRYSTAL_RISK_DECIMAL,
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
        case "update_convert_and_withdraw_from_htx":
            try:
                convert_data = request["payload"]
                gateway.update_converted(convert_data)
                log.info("successfully updated convert flag")

                gateway.htx_withdraw(convert_data["conversion_id"])
                log.info(f"{request['function']}")
            except HTTPError as e:
                if "transaction hash already exists" in e.strerror:
                    log.warning(f"transaction already exists {transaction}")
                    return
                raise e
        case "bank_deposit_binance_withdraw":
            details: TransferAssetBankDeposit = request["payload"]
            gateway.bank_deposit_binance_withdraw(
                bank_deposit_id=details["bank_deposit_id"],
                amount=details["amount"],
            )
            log.info(
                f"{request['function']}: {details['amount']} ->"
                f" bank deposit:{details['bank_deposit_id']}",
            )
        case "bank_deposit_verify_withdraw":
            details: ConfirmTransferAssetBankDeposit = request["payload"]
            gateway.bank_deposit_verify_withdraw(
                bank_deposit_id=details["bank_deposit_id"],
                binance_withdraw_id=details["binance_withdraw_id"],
            )
            log.info(
                f"{request['function']}: "
                f"{details['binance_withdraw_id']} ->"
                f" bank deposit:{details['bank_deposit_id']}",
            )
        case "create_bank_deposit_withdraw_transaction":
            data = request["payload"]
            bank_deposit_id = data.pop("bank_deposit_id")
            gateway.create_bank_deposit_withdraw_transaction(
                bank_deposit_id=bank_deposit_id,
                transaction=data,
            )
            log.info(f"create_binance_withdraw {transaction}")
        case "update_conversion_htx_withdraw_id_and_verify_withdraw":
            payload = request["payload"]
            gateway.update_htx_withdraw_id_and_verify(payload)
        case "create_htx_withdraw":
            transaction = request["payload"]
            gateway.create_htx_withdraw(transaction)
            log.info(f"create_htx_withdraw {transaction}")
        case "update_kyc_state":
            details = request["payload"]
            gateway.update_kyc_state(details)
            log.info(f"update kyc state {details}")
        case "update_fiat_payment_status":
            details = request["payload"]
            gateway.update_fiat_payment_status(details)
            log.info(f"update fiat payment status {details}")
        case "update_user_chat_id":
            details: dict = request["payload"]
            user_id = details["user_id"]
            chat_id = details["chat_id"]
            gateway.update_user_chat_id(user_id, chat_id)
            log.info(f"update user: {user_id} - chat_id: {chat_id}")
        case "create_hook":
            details = request["payload"]
            gateway.create_hook(details)
            log.info(f"webhook history added. {details}")
        case "mark_conversion_failed":
            details: dict = request["payload"]
            conversion_id = details["conversion_id"]
            gateway.mark_conversion_failed(conversion_id=conversion_id)
            log.info(f"marked conversion: {details} as failed")
        case "mark_conversion_pending":
            details: dict = request["payload"]
            conversion_id = details["conversion_id"]
            gateway.mark_conversion_pending(conversion_id=conversion_id)
            log.info(f"marked conversion: {details} as pending")
        case "update_transaction_kyt":
            details: dict = request["payload"]
            tx_id = details["tx_id"]

            kyt_risk_score = details.get("kyt_riskscore")
            if kyt_risk_score:
                details["kyt_riskscore"] = kyt_risk_score * CRYSTAL_RISK_DECIMAL

            gateway.update_transaction_kyt(tx_id=tx_id, details=details)
            log.info(f"KYT of transaction id: '{tx_id}' has been updated")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
