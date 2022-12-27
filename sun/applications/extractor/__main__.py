import time

from sun.applications.extractor.settings import (
    DEBUG,
    BLOCKCHAIN_API_URL,
    GATEWAY_URL,
    INTERVAL,
    NETWORK,
    RABBIT_URL,
    QUEUE,
    START_BLOCK,
)
from sun.infrastructures.microservices.blockchain import (
    BlockchainAdapter,
    BlockNotFound,
    BlockNotValidated
)
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.infrastructures.microservices.transporter import TransporterAdapter
from sun.interfaces.log import log

gateway = GatewayAdapter(api_url=GATEWAY_URL)
blockchain = BlockchainAdapter(api_url=BLOCKCHAIN_API_URL)
transporter = TransporterAdapter(rabbit_url=RABBIT_URL, queue=QUEUE)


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
        except BlockNotValidated:
            log.info(f"block not Validated, sleep for {INTERVAL * 2} seconds")
            time.sleep(INTERVAL * 2)
            continue

        addresses = []
        for wallet in wallets:
            addresses.append(wallet.address)

        for transaction in block.transactions:
            if transaction["receiver"] in addresses:
                log.info(f"found transaction ({transaction['hash']})")
                timed_transaction = dict(transaction) | {"time": block.time}
                transporter.transfer_transaction(
                    transaction=timed_transaction,
                )

        last_height += 1


if __name__ == "__main__":
    main()
