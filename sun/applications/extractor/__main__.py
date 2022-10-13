import time

from sun.applications.extractor.settings import (
    BLOCKCHAIN_API_URL,
    GATEWAY_URL,
    INTERVAL,
    COIN,
    WALLET_TTL,
    NETWORK,
    RABBIT_URL,
    QUEUE,
)
from sun.infrastructures.microservices.blockchain import (
    BlockchainAdapter,
    BlockNotFound,
)
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.infrastructures.microservices.transporter import TransporterAdapter
from sun.interfaces.log import log

gateway = GatewayAdapter(api_url=GATEWAY_URL)
blockchain = BlockchainAdapter(api_url=BLOCKCHAIN_API_URL)
transporter = TransporterAdapter(rabbit_url=RABBIT_URL, queue=QUEUE)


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
                timed_transaction = dict(transaction) | {"time": block.time}
                transporter.transfer_transaction(
                    transaction=timed_transaction,
                )

        last_height += 1


if __name__ == "__main__":
    main()
