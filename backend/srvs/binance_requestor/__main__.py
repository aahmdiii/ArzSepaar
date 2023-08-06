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
    BinanceBuyOrder,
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
            binance.post_withdrawal(
                withdrawal_id=withdrawal["withdrawal_id"],
                network_title=withdrawal["network_title"],
                currency_title=withdrawal["currency_title"],
                amount=withdrawal["amount"],
                address=withdrawal["address"],
            )

            # TODO send updates to gateway

            # CAUTION
            # this function is used for both 1. user/shop withdraw and 2. bank charging

            log.info(
                f"Withdraw [{withdrawal['withdrawal_id']}] "
                f"amount: [{withdrawal['amount']} {withdrawal['currency_title']} | {withdrawal['network_title']}] "
                f"address: [{withdrawal['address']}]",
            )

        case "convert_to_stable":
            order: BinanceOrder = request["payload"]

            user_id = order["user_id"]

            binance.sell(
                origin_coin_code=order["currency_title"],
                destination_coin_code="USDT",
                amount=order["amount"],
            )

            # TODO send updates to gateway

            log.info(f"Sold [{order['amount']} {order['currency_title']}] for user: [{user_id}]")

        case "buy":
            order: BinanceBuyOrder = request["payload"]

            binance.buy(
                origin_coin_code=order["currency_title"],
                destination_coin_code="USDT",
                amount=order["amount"],
            )

            # this try/except block guarantees that running into some problem while adding request to gateway queue
            # won't result in buying the coin for several times in binance
            try:
                gateway.transfer_asset(
                    details={
                        "network_id": order["network_id"],
                        "amount": order["amount"],
                    },

                )
            except Exception:
                log.error(
                    "There was a problem while tried to send request to gateway. Please transfer_asset manually.")
                return

            log.info(f"Bought [{order['amount']} {order['currency_title']}]")

        case "exchange":
            payload = request["payload"]

            result = binance.sell(
                origin_coin_code=payload["origin_coin_code"],
                destination_coin_code=payload["destination_coin_code"],
                amount=payload["amount"],
            )
            log.info(f"Coin successfully exchange  {result['clientOrderId']}")
            try:
                gateway.create_exchange_and_withdraw_from_binance(
                    payment_id=payload["payment_id"],
                    amount=order["amount"],

                )
            except Exception as ex:
                log.error(
                    f"There was a problem while tried to send request to gateway. Please transfer_asset manually.{ex}",
                )
                return

            log.info(f"exchanged [{payload['amount']} {payload['origin_coin_code']} {payload['destination_coin_code']}]")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
