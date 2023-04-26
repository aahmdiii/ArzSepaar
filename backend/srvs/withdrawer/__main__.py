from backend.adapters.binance_api import BinanceApiAdapter
from backend.adapters.gateway import GatewayAdapter
from backend.libs.log import log
from backend.libs.rabbit import (
    RabbitAdapter,
    RabbitConnection,
)
from backend.srvs.withdrawer.settings import (
    BINANCE_API_URL,
    GATEWAY_URL,
    VALIDATE_WITHDRAW_RABBIT_QUEUE,
    WITHDRAW_RABBIT_QUEUE,
    WITHDRAW_RABBIT_URL,
)

rabbit_connection = RabbitConnection(url=WITHDRAW_RABBIT_URL)
withdraw_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=WITHDRAW_RABBIT_QUEUE,
)

validate_withdraw_queue = RabbitAdapter(
    connection=rabbit_connection,
    queue=VALIDATE_WITHDRAW_RABBIT_QUEUE,
)

binance = BinanceApiAdapter(BINANCE_API_URL)
gateway = GatewayAdapter(api_url=GATEWAY_URL)


def post_withdraw_request(withdrawal: dict):
    result = binance.post_withdrawal(
        currency_title=withdrawal["currency"],
        network_title=withdrawal["network"],
        amount=withdrawal["amount"],
        address=withdrawal["address"],
        withdrawal_id=withdrawal["withdrawal_id"],
    )
    reference = result["id"]

    validate_withdraw_queue.publish(
        {
            "withdrawal_id": withdrawal["withdrawal_id"],
            "reference": reference,
        },
    )

    log.info(
        f"withdraw successfully posted to binance api, "
        f"withdrawal {withdrawal['withdrawal_id']} "
        f"sent {withdrawal['amount']} "
        f"{withdrawal['currency']}-{withdrawal['network']} to "
        f"{withdrawal['address']}",
    )


def validate_withdrawal(withdrawal: dict):
    result = binance.get_withdraw_details(withdrawal_id=withdrawal["withdrawal_id"])
    transaction_hash = result["txId"]

    gateway.validate_withdrawal(
        withdrawal_id=withdrawal["withdrawal_id"],
        external_reference=withdrawal["reference"],
        transaction_hash=transaction_hash,
    )

    log.info(
        f"withdraw updated with returned with "
        f"external_reference {withdrawal['reference']} "
        f"transaction_hash {withdrawal['transaction_hash']}",
    )


def main():
    withdraw_queue.consume(post_withdraw_request)
    validate_withdraw_queue.consume(validate_withdrawal)
    rabbit_connection.start_consuming()


if __name__ == "__main__":
    main()
