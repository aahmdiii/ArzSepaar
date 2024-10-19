from time import (
    sleep,
)

from backend.clients.htx import (
    HTXClient,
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
from backend.srvs.htx_requestor.settings import (
    HTX_API_URL,
    HTX_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    ORDER_DELAY,
    RABBIT_URL,
    VERIFY_DELAY,
    WITHDRAW_DELAY,
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)

htx = HTXClient(
    htx_api_url=HTX_API_URL,
)
rabbit = RabbitAdapter(
    url=RABBIT_URL,
    queue=HTX_REQUESTS_QUEUE,
)


def callback(request):
    match request["function"]:
        case "convert":
            payload = request["payload"]

            log.info(f"sleep {ORDER_DELAY} for convert")
            sleep(ORDER_DELAY)

            try:
                result = htx.convert(
                    client_order_id=payload["client_order_id"],
                    destination_coin=payload["origin_coin_code"],
                    origin_coin=payload["destination_coin_code"],
                    amount=payload["amount"],
                )
            except Exception as e:
                log.error(f"Error in convert: {e}")
                return

            log.info(f"Coin successfully convert  {result['symbol']}")

            gateway.update_convert_and_withdraw_from_htx(
                conversion_id=payload["client_order_id"],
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
            sleep(WITHDRAW_DELAY)

            log.info(f"withdraw_and_update_conversion {payload}")
            result = htx.post_withdrawal(
                client_order_id=payload["client_order_id"],
                network_token_standard=payload["network_token"],
                coin=payload["coin_code"],
                amount=payload["amount"],
                address=payload["address"],
            )
            gateway.update_conversion_htx_withdraw_id_and_verify_withdraw(
                htx_withdraw_id=result["withdrawal_id"],
                conversion_id=payload["client_order_id"],
            )
            log.info(f"Withdrawal {result}")
        case "verify_withdraw":
            payload = request["payload"]

            log.info(f"verify_withdraw {payload}")

            log.info(f"sleep {VERIFY_DELAY} for verify withdraw")
            sleep(VERIFY_DELAY)

            result = htx.get_withdrawal(client_order_id=payload["client_order_id"])
            log.info(f"retrieve htx withdrawal data {result}")
            transaction = {
                "receiver": result["address"],
                "amount": result["amount"],
                "coin": result["currency"],
                "sender": result["from_address"],
                "hash": result["tx_hash"],
                "time": result["time"],
                "network_token": result["network_token"],
                "fee": result["fee"],
                "conversion_id": payload["client_order_id"],
            }
            gateway.create_htx_withdraw(transaction)
            log.info(f"send to queue for create_htx_withdraw {transaction}")


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
