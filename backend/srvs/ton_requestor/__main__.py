from time import sleep

from backend.types import (
    BankTransaction,
    PrivateTransaction,
    Request,
    WithdrawTransaction,
)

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
from backend.srvs.ton_requestor.settings import (
    BANK_ADDRESS,
    BANK_PRIVATE_KEY,
    BLOCKCHAIN_API_URL,
    BLOCKCHAIN_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    HOTWALLET_PRIVATE_KEY,
    RABBIT_URL,
    BLOCKCHAIN_GRPC_URL,
)
import api.gen.pb.ton_pb2_grpc as ton_grpc
import api.gen.pb.ton_pb2 as ton_pb
import grpc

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
ton_grpc_channel = grpc.insecure_channel(BLOCKCHAIN_GRPC_URL)
stub = ton_grpc.TonAPIServiceStub(ton_grpc_channel)


def callback(request: Request):
    try:
        match request["function"]:
            case "send_transaction":
                transaction: PrivateTransaction = request["payload"]

                send_tx_request = ton_pb.SendTransactionRequest(
                    sender=transaction["sender"],
                    receiver=transaction["receiver"],
                    amount=transaction["amount"],
                    private_key=transaction["private_key"],
                )

                if transaction["currency"] == "TON":
                    result = stub.SendTonTransaction(send_tx_request)
                else:
                    result = stub.SendJettonTransaction(send_tx_request)

                log.info(result.tx_hash)
                sleep(20)
                new_transaction = blockchain.get_transaction(result.tx_hash)[0]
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
            case "send_htx_transaction":
                data = request["payload"]

                send_tx_request = ton_pb.SendTransactionRequest(
                    sender=data["sender"],
                    receiver=data["receiver"],
                    amount=data["amount"],
                    private_key=data["private_key"],
                )
                if data["currency"] == "TON":
                    result = stub.SendTonTransaction(send_tx_request)
                else:
                    result = stub.SendJettonTransaction(send_tx_request)

                new_transaction = blockchain.get_transaction(result.tx_hash)[0]
                new_transaction = dict(new_transaction) | {
                    "conversion_id": data["conversion_id"],
                }

                gateway.create_collect_and_convert_and_reclaim(
                    transaction=new_transaction,
                )
                log.info(f"HTX transaction has been send {result['tx_hash']}")

            case "send_bank_transaction":
                transaction = request["payload"]

                send_tx_request = ton_pb.SendTransactionRequest(
                    sender=BANK_ADDRESS,
                    receiver=transaction["receiver"],
                    amount=transaction["amount"],
                    private_key=BANK_PRIVATE_KEY,
                )

                if transaction["currency"] == "TON":
                    result = stub.SendTonTransaction(send_tx_request)
                else:
                    result = stub.SendJettonTransaction(send_tx_request)

                log.info(result.tx_hash)
                sleep(20)

                result = blockchain.get_adjacent_transaction(result.tx_hash)

                new_transaction = blockchain.get_transaction(result["tx_hash"])[0]
                new_transaction = dict(new_transaction) | {
                    "payment": transaction["payment"],
                }
                gateway.create_delegate_and_collect(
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
                    send_tx_request = ton_pb.SendTransactionRequest(
                        sender=transaction["sender"],
                        receiver=transaction["receiver"],
                        amount=transaction["amount"],
                        private_key=HOTWALLET_PRIVATE_KEY,
                    )
                    if transaction["currency"] == "TON":
                        result = stub.SendTonTransaction(send_tx_request)
                    else:
                        result = stub.SendJettonTransaction(send_tx_request)
                    gateway.mark_withdrawal_pending(details=details)
                except Exception:
                    gateway.mark_withdrawal_failed(details=details)

                if result is not None:
                    tx_hash = result.tx_hash
                    log.info(f"Withdraw transaction has been send {tx_hash}")

                    try:
                        # send results to gateway
                        details = {
                            "withdrawal_id": withdrawal_id,
                            "transaction_hash": tx_hash,
                        }
                        gateway.update_withdrawal_tx_hash(details)
                    except Exception as err:
                        log.error(err)
                        log.error(
                            f"Error in save tx hash - withdraw id:"
                            f" [{withdrawal_id}] - tx hash: [{tx_hash}]",
                        )

    except Exception as e:
        log.error(e)


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
