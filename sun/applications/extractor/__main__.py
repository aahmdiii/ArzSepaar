import time

from sun.applications.extractor.settings import (
    BLOCKCHAIN_API_URL,
    GATEWAY_URL,
    INTERVAL,
    COIN,
    WALLET_TTL,
    NETWORK,
    TRANSACTIONS_QUEUE,
)
from sun.infrastructures.microservices.blockchain import (
    BlockchainAdapter,
    BlockNotFound,
)
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.infrastructures.queue.tasks import (
    transfer_transaction,
)
from sun.interfaces.log import log

gateway = GatewayAdapter(GATEWAY_URL)
blockchain = BlockchainAdapter(BLOCKCHAIN_API_URL)


def main():
    last_height = None
    while True:
        wallets = gateway.get_active_wallets(
            network=NETWORK,
            coin=COIN,
            ttl=WALLET_TTL,
        )
        log.info(f"found {len(wallets)} active wallets")

        if not wallets:
            log.info(f"no wallet found, sleep for 1 second")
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

        addresses = []
        for wallet in wallets:
            addresses.append(wallet.address)

        for transaction in block.transactions:
            condition = (
                transaction["coin"] == COIN
                and
                transaction["receiver"] in addresses
            )
            if condition:
                log.info(f"found transaction ({transaction['hash']})")
                transfer_transaction(
                    queue=TRANSACTIONS_QUEUE,
                    transaction=transaction,
                )

        last_height += 1


if __name__ == "__main__":
    main()
