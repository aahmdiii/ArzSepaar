import asyncio
from time import (
    sleep,
)

from backend.clients.crystal_intelligence import (
    AsyncCrystalIntelligenceClient,
    CrystalIntelligenceClient,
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
from backend.types import (
    CrystalResponseStatus,
    CrystalTransaction,
    Request,
)

from backend.srvs.crystal_requestor.settings import (
    CRYSTAL_API_URL,
    CRYSTAL_REQUESTS_QUEUE,
    GATEWAY_REQUESTS_QUEUE,
    KYT_RETRY_DELAY,
    MAX_KYT_RETRY,
    RABBIT_URL,
)
import nest_asyncio
nest_asyncio.apply()

async_gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)

crystal = CrystalIntelligenceClient(
    api_url=CRYSTAL_API_URL,
)
async_crystal = AsyncCrystalIntelligenceClient(
    rabbit_url=RABBIT_URL,
    queue=CRYSTAL_REQUESTS_QUEUE,
)

rabbit = RabbitAdapter(
    url=RABBIT_URL,
    queue=CRYSTAL_REQUESTS_QUEUE,
)


async def decide_payment_next_step_by_status(
    transaction: CrystalTransaction,
    kyt_status: CrystalResponseStatus,
    riskscore: int | None,
) -> None:
    transaction_id = transaction["tx_id"]
    tx_hash = transaction["tx_hash"]

    if kyt_status in (CrystalResponseStatus.READY, CrystalResponseStatus.FAILED):
        tx = {
            "tx_id": transaction_id,
            "tx_hash": tx_hash,
            "kyt_status": kyt_status,
            "kyt_riskscore": riskscore,
        }
        async_gateway.update_transaction_kyt(tx)

        log.info(
            f"KYT has been done and status was '{kyt_status}',"
            f"'tx_id: {transaction_id}' `tx_hash: {tx_hash}`",
        )

    else:
        num_of_retries = transaction.get("retried_num") or 0
        if num_of_retries > 0:
            log.info(f"sleep {KYT_RETRY_DELAY} for retrying kyt")
            sleep(KYT_RETRY_DELAY)

        num_of_retries += 1

        if num_of_retries > MAX_KYT_RETRY:
            tx = {
                "tx_id": transaction_id,
                "tx_hash": tx_hash,
                "kyt_status": kyt_status,
                "kyt_riskscore": riskscore,
            }
            async_gateway.update_transaction_kyt(tx)
            return

        transaction["retried_num"] = num_of_retries

        async_crystal.get_transaction(transaction)

        log.warning(
            f"KYT is still pending and status is '{kyt_status}',"
            f"number of retries: '{num_of_retries}',"
            f"'tx_id: {transaction_id}' `tx_hash: {tx_hash}`",
        )


async def callback(request: Request) -> None:
    match request["function"]:
        case "add_transaction":
            transaction: CrystalTransaction = request["payload"]

            response = crystal.add_transaction(
                tx_hash=transaction["tx_hash"],
                direction=transaction["direction"],
                address=transaction["address"],
                currency_code=transaction["currency_code"],
                native_coin=transaction["native_coin"],
                name=transaction["name"],
            )

            status = response["status"]
            riskscore = response.get("risk_score")

            await decide_payment_next_step_by_status(
                transaction=transaction,
                kyt_status=status,
                riskscore=riskscore,
            )
        case "get_transaction":
            transaction: CrystalTransaction = request["payload"]

            response = crystal.get_transaction(tx=transaction["tx_hash"])

            # it returns a list of txs that filtered by 'txs' field
            tx_resp = None
            if response:
                tx_resp = response[0]

            if not tx_resp:
                return

            status = tx_resp["status"]
            riskscore = tx_resp.get("risk_score")

            await decide_payment_next_step_by_status(
                transaction=transaction,
                kyt_status=status,
                riskscore=riskscore,
            )


def main() -> None:
    asyncio.run(rabbit.consume(callback=callback))


if __name__ == "__main__":
    main()
