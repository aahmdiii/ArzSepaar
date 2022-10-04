import time

from sun.applications.extractor.settings import (
    BLOCKCHAIN_API_URL,
    GATEWAY_URL,
    WALLET_DELAY,
    BLOCKCHAIN_DELAY,
    COIN,
    WALLET_TTL,
)
from sun.infrastructures.microservices.blockchain import BlockchainAdapter, BlockNotFound
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.infrastructures.queues.transactions import (
    send_transaction_to_gateway,
    send_transaction_to_transporter,
)
from sun.interfaces.log import log

gateway = GatewayAdapter(GATEWAY_URL)
blockchain = BlockchainAdapter(BLOCKCHAIN_API_URL)


def main():
    last_height = None
    while True:
        wallets = gateway.get_active_wallets(coin__code=COIN, ttl=WALLET_TTL)
        log.info(f"found {len(wallets)} active wallets")

        if not wallets:
            log.info(f"no wallet found, sleep for {WALLET_DELAY} seconds")
            time.sleep(WALLET_DELAY)
            last_height = 0
            continue

        if not last_height:
            last_height = blockchain.get_height()
        log.info(f"current height is {last_height}")

        try:
            block = blockchain.get_block(last_height)
        except BlockNotFound:
            log.info(f"block not found, sleep for {BLOCKCHAIN_DELAY} seconds")
            time.sleep(BLOCKCHAIN_DELAY)
            continue

        addresses = []
        for wallet in wallets:
            addresses.append(wallet.address)

        for transaction in block.transactions:
            if transaction["receiver"] in addresses:
                log.info(f"found transaction ({transaction['hash']})")
                send_transaction_to_gateway.delay(transaction)
                send_transaction_to_transporter.delay(transaction)

        last_height += 1


if __name__ == "__main__":
    main()
