from backend.clients.binance import BinanceClient
from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs.log import log
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.srvs.binance_requestor.settings import (
    BINANCE_API_URL,
    BINANCE_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    RABBIT_URL,
)
from backend.types import (
    BinanceOrder,
    Request,
    Withdrawal,
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)

binance = BinanceClient(
    binance_api_url=BINANCE_API_URL,
)
rabbit = RabbitAdapter(
    url=RABBIT_URL,
    queue=BINANCE_REQUESTS_QUEUE,
)


def callback(request: Request):
    match request["function"]:
        case "post_withdrawal":
            withdrawal: Withdrawal = request["payload"]
            binance.post_withdrawal(**withdrawal)

            # TODO send updates to gateway

            log.info(
                f"Withdraw [{withdrawal['withdrawal_id']}] "
                f"amount: [{withdrawal['amount']} {withdrawal['currency_title']} | {withdrawal['network_title']}] "
                f"address: [{withdrawal['address']}]",
            )

        case "convert_to_stable":
            order: BinanceOrder = request["payload"]

            user_id = order["user_id"]

            binance.convert_to_stable(
                currency_title=order["currency_title"],
                amount=order["amount"],
            )

            # TODO send updates to gateway

            log.info(f"Sold [{order['amount']} {order['currency_title']}] for user: [{user_id}]")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
