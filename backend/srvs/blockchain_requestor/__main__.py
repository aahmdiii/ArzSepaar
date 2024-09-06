from time import sleep

from backend.clients.blockchain import (
    BlockchainClient,
)
from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs.log import (
    log,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.srvs.blockchain_requestor.settings import (
    BANK_ADDRESS,
    BANK_PRIVATE_KEY,
    BLOCKCHAIN_API_URL,
    BLOCKCHAIN_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    HOTWALLET_PRIVATE_KEY,
    RABBIT_URL,
)
from backend.types import (
    BankTransaction,
    PrivateTransaction,
    Request,
    WithdrawTransaction,
)
from backend.types.exceptions import NetworkError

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


def send_transaction(
    target_blockchain: BlockchainClient,
    transaction: dict,
) -> dict:
    _transaction = {
        "sender": transaction["sender"],
        "receiver": transaction["receiver"],
        "amount": transaction["amount"],
        "currency": transaction["currency"],
    }
    result = target_blockchain.send_transaction(
        priv_key=transaction["private_key"],
        transaction=_transaction,
    )

    return result


def callback(request: Request):
    try:
        match request["function"]:
            case "send_transaction":
                transaction: PrivateTransaction = request["payload"]
                result = send_transaction(blockchain, transaction)

                new_transaction = None
                for _ in range(4):
                    try:
                        new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
                    except NetworkError:
                        sleep(15)
                    else:
                        break

                if new_transaction is None:
                    log.info(
                        f"Transaction has not been found {result['tx_hash']} "
                        f"for payment with id: {transaction["payment"]}"
                    )
                    return

                new_transaction = dict(new_transaction) | {
                    "payment": transaction["payment"],
                }

                if transaction["receiver"] == BANK_ADDRESS:
                    gateway.create_reclaim(
                        transaction=new_transaction,
                    )
                else:
                    gateway.create_collect_and_reclaim(
                        transaction=new_transaction,
                    )

                log.info(f"Transaction has been send {result['tx_hash']}")
            case "send_binance_transaction":
                data = request["payload"]
                _transaction = {
                    "sender": data["sender"],
                    "receiver": data["receiver"],
                    "amount": data["amount"],
                    "currency": data["currency"],
                }
                result = blockchain.send_transaction(
                    priv_key=data["private_key"],
                    transaction=_transaction,
                )
                new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
                new_transaction = dict(new_transaction) | {
                    "conversion_id": data["conversion_id"],
                }

                gateway.create_collect_and_convert_and_reclaim(
                    transaction=new_transaction,
                )
                log.info(f"Binance transaction has been send {result['tx_hash']}")

            case "send_bank_transaction":
                # TODO: IMPORTANT security issue: we should validate each
                #  transaction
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
                if "ton" in BLOCKCHAIN_REQUESTS_QUEUE:
                    result = blockchain.get_adjacent_transaction(result["tx_hash"])

                new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
                new_transaction = dict(new_transaction) | {
                    "payment": transaction["payment"],
                }
                gateway.create_delegate_and_collect(
                    transaction=new_transaction,
                )

                log.info(f"Transaction has been send {result['tx_hash']}")

            case "send_bank_delegate":
                transaction: BankTransaction = request["payload"]

                _transaction = {
                    "sender": BANK_ADDRESS,
                    "receiver": transaction["receiver"],
                    "amount": transaction["amount"],
                }
                result = blockchain.delegate(
                    priv_key=BANK_PRIVATE_KEY,
                    transaction=_transaction,
                )

                new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
                new_transaction = dict(new_transaction) | {
                    "payment": transaction["payment"],
                }
                gateway.create_delegate_and_collect(
                    transaction=new_transaction,
                )

                log.info(f"Transaction has been send {result['tx_hash']}")

            case "send_bank_undelegate":
                transaction: BankTransaction = request["payload"]

                _transaction = {
                    "sender": BANK_ADDRESS,
                    "receiver": transaction["receiver"],
                    "amount": transaction["amount"],
                }
                result = blockchain.undelegate(
                    priv_key=BANK_PRIVATE_KEY,
                    transaction=_transaction,
                )

                new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
                new_transaction = dict(new_transaction) | {
                    "payment": transaction["payment"],
                }
                gateway.create_reclaim(
                    transaction=new_transaction,
                )

                log.info(f"Transaction has been send {result['tx_hash']}")

            case "send_withdraw_transaction":
                transaction: WithdrawTransaction = request["payload"]
                withdrawal_id = transaction["withdrawal_id"]

                # Appending the hotwallet private key.
                transaction["private_key"] = HOTWALLET_PRIVATE_KEY

                result: dict | None = None
                details = {
                    "withdrawal_id": withdrawal_id,
                }
                try:
                    result = send_transaction(blockchain, transaction)
                    gateway.mark_withdrawal_pending(details=details)
                except Exception:
                    gateway.mark_withdrawal_failed(details=details)

                if result is not None:
                    tx_hash = result["tx_hash"]
                    log.info(f"Withdraw transaction has been send {tx_hash}")

                    try:
                        # send results to gateway
                        details = {
                            "withdrawal_id": withdrawal_id,
                            "transaction_hash": tx_hash,
                        }
                        gateway.update_withdrawal_tx_hash(details)
                    except Exception:
                        log.error(
                            f"Error in save tx hash - withdraw id:"
                            f" [{withdrawal_id}] - tx hash: [{tx_hash}]",
                        )

            case "send_conversion_transaction":
                payload = request["payload"]
                conversion_id = payload["conversion_id"]

                _transaction = {
                    "sender": payload["sender"],
                    "receiver": payload["receiver"],
                    "amount": payload["amount"],
                    "currency": payload["currency"],
                }

                result: dict | None = None
                details = {
                    "conversion_id": conversion_id,
                }
                try:
                    result = blockchain.send_transaction(
                        priv_key=payload["private_key"],
                        transaction=_transaction,
                    )
                    gateway.mark_conversion_pending(details=details)
                except Exception:
                    gateway.mark_conversion_failed(details=details)

                if result is not None:
                    # we are pretty sure that tx_hash is available
                    tx_hash = result["tx_hash"]
                    try:
                        new_transaction = blockchain.get_transaction(tx_hash)[0]
                        new_transaction = dict(new_transaction) | {
                            "conversion_id": conversion_id,
                        }

                        gateway.create_conversion_transfer_and_convert(
                            transaction=new_transaction,
                        )
                        log.info(
                            f"Binance transaction has been send {tx_hash}",
                        )
                    except Exception:
                        log.error(
                            f"Error in save tx hash - conversion id:"
                            f" [{conversion_id}] - tx hash: [{tx_hash}]",
                        )
    except Exception as e:
        log.error(e)


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
