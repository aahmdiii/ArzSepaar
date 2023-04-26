import time

from backend.adapters.blockchain import (
    BlockchainAdapter,
    BlockNotFound,
    BlockNotValidated,
)
from backend.adapters.gateway import AsyncGatewayAdapter, GatewayAdapter
from backend.libs.log import log
from backend.srvs.extractor.settings import (
    BLOCKCHAIN_API_URL,
    DEBUG,
    GATEWAY_URL,
    INTERVAL,
    NETWORK,
    QUEUE,
    RABBIT_URL,
    START_BLOCK,
)

gateway = GatewayAdapter(
    api_url=GATEWAY_URL,
)
async_gateway = AsyncGatewayAdapter(
    rabbit_url=RABBIT_URL,
    queue=QUEUE,
)
blockchain = BlockchainAdapter(api_url=BLOCKCHAIN_API_URL)


def main():
    last_height = None
    if DEBUG and START_BLOCK:
        last_height = START_BLOCK

    while True:
        wallets = gateway.get_active_wallets(
            network=NETWORK,
        )
        log.info(f"found {len(wallets)} active wallets")

        if not wallets:
            log.info("no wallet found, sleep for 1 second")
            time.sleep(1)
            last_height = 0
            continue

        if not last_height:
            last_height = blockchain.get_height()
        log.info(f"current height is {last_height}")

        try:
            block = blockchain.get_block(last_height)
        except BlockNotFound:
            log.info(f"block not found, sleep for {INTERVAL} seconds")
            time.sleep(INTERVAL)
            continue
        except BlockNotValidated:
            log.info(f"block not Validated, sleep for {INTERVAL * 2} seconds")
            time.sleep(INTERVAL * 2)
            continue

        for transaction in block.transactions:
            for wallet in wallets:
                if transaction["receiver"].lower() == wallet.address.lower():
                    if wallet.currency_name != transaction["currency"]:
                        continue
                    log.info(f"found transaction ({transaction['hash']})")
                    timed_transaction = dict(transaction) | {"time": block.time}
                    async_gateway.create_deposit_and_transfer_or_loan(
                        transaction=timed_transaction,
                    )

        last_height += 1


if __name__ == "__main__":
    main()
