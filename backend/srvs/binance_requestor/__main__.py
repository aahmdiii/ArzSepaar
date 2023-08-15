from time import sleep

from backend.clients.binance import BinanceClient
from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs.log import log
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.srvs.binance_requestor.settings import (
    AWAIT_DURATION,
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
                withdraw_order_id=withdrawal["withdrawal_id"],
                network=withdrawal["network_title"],
                coin=withdrawal["currency_title"],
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

        case "convert":
            payload = request["payload"]

            try:
                result = binance.convert(
                    origin_coin_code=payload["origin_coin_code"],
                    destination_coin_code=payload["destination_coin_code"],
                    amount=payload["amount"],
                )
            except Exception as e:
                log.error(f"Error binance.convert {e}")
            log.info(f"Coin successfully convert  {result['symbol']}")

            gateway.update_convert_and_withdraw_from_binance(
                conversion_id=payload["conversion_id"],
                amount=result["amount"],

            )
            log.info(
                f"converted [{payload['amount']} {payload['origin_coin_code']} {payload['destination_coin_code']}]")
        case "withdraw_and_update_conversion":
            payload = request["payload"]
            log.info(f"withdraw_and_update_conversion {payload}")
            result = binance.post_withdrawal(
                withdraw_order_id=payload["conversion_id"],
                network=payload["native_coin_code"],
                coin=payload["coin_code"],
                amount=payload["amount"],
                address=payload["address"],
            )
            gateway.update_conversion_binance_withdraw_id_and_verify_withdraw(
                binance_withdraw_id=result["id"],
                conversion_id=payload["conversion_id"],
            )
            log.info(f"Withdrawal {result}")
        case "verify_withdraw":
            payload = request["payload"]

            log.info(f"verify_withdraw {payload}")

            sleep(AWAIT_DURATION)
            log.info(f"sleep {AWAIT_DURATION} for verify withdraw")

            result = binance.get_withdraw_details(
                withdraw_order_id=payload["withdraw_order_id"],
            )
            log.info(f"retrieve binance withraw data {result}")
            transaction = {
                "receiver": result["address"],
                "amount": result["amount"],
                "coin": result["coin"],
                "sender": result["info"],
                "hash": result["txId"],
                "time": result["completeTime"],
                "network": result["network"],
                "fee": result["transactionFee"],
                "conversion_id": payload["withdraw_order_id"],
            }
            gateway.create_binance_withdraw(transaction)
            log.info(f"send to queue for create_binance_withdraw {transaction}")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
