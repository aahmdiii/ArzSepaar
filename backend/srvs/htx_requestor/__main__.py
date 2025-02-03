import asyncio
from asyncio import (
    sleep,
)

from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.clients.htx import (
    HTXClient,
)
from backend.libs.log import (
    log,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)

from backend.srvs.htx_requestor.settings import (
    GATEWAY_REQUESTS_QUEUE,
    HTX_API_URL,
    HTX_REQUESTS_QUEUE,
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

htx = HTXClient(
    htx_api_url=HTX_API_URL,
)
rabbit = RabbitAdapter(
    url=RABBIT_URL,
    queue=HTX_REQUESTS_QUEUE,
)


async def callback(request):
    match request["function"]:
        case "convert":
            payload = request["payload"]

            log.info(f"sleep {ORDER_DELAY} for convert")
            await sleep(ORDER_DELAY)

            try:
                result = htx.convert(
                    client_order_id=payload["client_order_id"],
                    destination_coin=payload["destination_coin_code"],
                    origin_coin=payload["origin_coin_code"],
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
            await sleep(WITHDRAW_DELAY)

            log.info(f"withdraw_and_update_conversion {payload}")
            result = htx.post_withdrawal(
                client_order_id=payload["client_order_id"],
                network_token_standard=payload["network_token"],
                coin=payload["coin_code"],
                amount=payload["amount"],
                address=payload["address"],
            )

            log.info(f"htx withdraw: {result}")

            gateway.update_conversion_htx_withdraw_id_and_verify_withdraw(
                htx_withdraw_id=result["withdrawal_id"],
                conversion_id=payload["conversion_id"],
            )
            log.info(f"Withdrawal {result}")
        case "verify_withdraw":
            payload = request["payload"]

            log.info(f"verify_withdraw {payload}")

            log.info(f"sleep {VERIFY_DELAY} for verify withdraw")
            await sleep(VERIFY_DELAY)

            client_order_id = payload["client_order_id"]
            conversion_id = payload["conversion_id"]

            withdrawal_tx_hash = None
            for _ in range(10):
                result = htx.get_withdrawal(client_order_id=client_order_id)

                state = result["state"]
                tx_hash = result.get("tx_hash")

                if state in ("confirmed", "wallet-transfer") and tx_hash is not None:
                    withdrawal_tx_hash = result["tx_hash"]
                elif state == "canceled":
                    log.info(f"withdrawal is canceled: {client_order_id}")
                    return

                if withdrawal_tx_hash is not None:
                    break

                await sleep(VERIFY_DELAY)

            if withdrawal_tx_hash is None:
                log.info(f"withdrawal is not confirmed yet: {client_order_id}")
                return

            transaction = {
                "hash": withdrawal_tx_hash,
                "conversion_id": conversion_id,
            }
            gateway.create_htx_withdraw(transaction)
            log.info(f"send to queue for create_htx_withdraw {transaction}")


def main():
    asyncio.run(rabbit.consume(callback=callback))


if __name__ == "__main__":
    main()
