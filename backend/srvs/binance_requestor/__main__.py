import asyncio
from asyncio import (
    sleep,
)

from backend.types import (
    BinanceBuyOrder,
    Request,
    Withdrawal,
)

from backend.clients.binance import (
    BinanceClient,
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
from backend.srvs.binance_requestor.settings import (
    BINANCE_API_URL,
    BINANCE_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    ORDER_DELAY,
    RABBIT_URL,
    VERIFY_DELAY,
    WITHDRAW_DELAY,
)
import nest_asyncio
nest_asyncio.apply()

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


async def callback(request: Request):
    match request["function"]:
        case "post_withdrawal":
            withdrawal: Withdrawal = request["payload"]
            response = binance.post_withdrawal(
                withdraw_order_id=withdrawal["withdraw_order_id"],
                network=withdrawal["network"],
                coin=withdrawal["coin"],
                amount=withdrawal["amount"],
                address=withdrawal["address"],
            )

            binance_withdraw_id = response["id"]

            try:
                gateway.bank_deposit_verify_withdraw(
                    details={
                        "bank_deposit_id": withdrawal["withdraw_order_id"],
                        "binance_withdraw_id": binance_withdraw_id,
                    },
                )
            except Exception as e:
                log.error(f"Error in post withdrawal: {e}")
                return

            log.info(
                f"Bank Deposit Id:{withdrawal['withdraw_order_id']},"
                f" Binance withdrawal id:{binance_withdraw_id}",
            )

        case "buy":
            order: BinanceBuyOrder = request["payload"]

            response = binance.buy(
                origin_coin_code=order["origin_coin_code"],
                destination_coin_code=order["destination_coin_code"],
                amount=order["amount"],
                is_quote=order["is_quote"],
            )

            bought_amount = response["executedQty"]

            # this try/except block guarantees that running into some problem
            # while adding request to gateway queue won't result in buying
            # the coin for several times in binance
            try:
                gateway.bank_deposit_binance_withdraw(
                    details={
                        "bank_deposit_id": order["transaction_request_id"],
                        "amount": bought_amount,
                    },
                )
            except Exception as e:
                log.error(f"Error in buy: {e}")
                return

            log.info(f"Bought [{order['amount']}$ {order['origin_coin_code']}]")

        case "convert":
            payload = request["payload"]

            log.info(f"sleep {ORDER_DELAY} for convert")
            await sleep(ORDER_DELAY)

            try:
                result = binance.convert(
                    origin_coin_code=payload["origin_coin_code"],
                    destination_coin_code=payload["destination_coin_code"],
                    amount=payload["amount"],
                )
            except Exception as e:
                log.error(f"Error in convert: {e}")
                return

            log.info(f"Coin successfully convert  {result['symbol']}")

            gateway.update_convert_and_withdraw_from_binance(
                conversion_id=payload["conversion_id"],
                amount=result["amount"],
            )
            log.info(
                f"converted [{payload['amount']} {payload['origin_coin_code']}"
                f" {payload['destination_coin_code']}]",
            )
        case "withdraw_and_update_conversion":
            payload = request["payload"]

            log.info(
                f"sleep {WITHDRAW_DELAY} for withdraw and update conversion",
            )
            await sleep(WITHDRAW_DELAY)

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

            log.info(f"sleep {VERIFY_DELAY} for verify withdraw")
            await sleep(VERIFY_DELAY)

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

        case "bank_deposit_verify_withdraw":
            payload = request["payload"]

            log.info(f"verify_withdraw for bank deposit {payload}")

            log.info(f"sleep {VERIFY_DELAY} for verify withdraw")
            await sleep(VERIFY_DELAY)

            result = binance.get_withdraw_details(
                withdraw_order_id=payload["bank_deposit_id"],
            )
            log.info(f"retrieve binance withdrawal data {result}")
            transaction = {
                "receiver": result["address"],
                "amount": result["amount"],
                "coin": result["coin"],
                "sender": result["info"],
                "hash": result["txId"],
                "time": result["completeTime"],
                "network": result["network"],
                "fee": result["transactionFee"],
                "bank_deposit_id": payload["bank_deposit_id"],
            }
            gateway.create_bank_deposit_withdraw_transaction(transaction)
            log.info(f"send to queue for create_binance_withdraw {transaction}")


def main():
    asyncio.run(rabbit.consume(callback=callback))


if __name__ == "__main__":
    main()
