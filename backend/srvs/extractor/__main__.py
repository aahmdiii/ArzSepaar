from backend.adapters.blockchain import (
    BlockchainAdapter,
)
from backend.adapters.gateway import AsyncGatewayAdapter, GatewayAdapter
from backend.libs.log import log
from backend.libs.rabbit import RabbitAdapter, RabbitConnection
from backend.srvs.extractor.settings import (
    BLOCKCHAIN_API_URL,
    DETECTOR_QUEUE,
    GATEWAY_QUEUE,
    GATEWAY_URL,
    RABBIT_URL,
)

gateway = GatewayAdapter(
    api_url=GATEWAY_URL,
)
async_gateway = AsyncGatewayAdapter(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_QUEUE,
)
blockchain = BlockchainAdapter(api_url=BLOCKCHAIN_API_URL)
rabbit_connection = RabbitConnection(url=RABBIT_URL)
rabbit = RabbitAdapter(
    connection=rabbit_connection,
    queue=DETECTOR_QUEUE,
)


def callback(request):
    wallets = request["active_wallets"]
    height = request["block"]["height"]

    log.info(f"found {len(wallets)} active wallets")
    log.info(f"current height is {height}")

    block = blockchain.get_block(height)

    for transaction in block.transactions:
        for wallet in wallets:
            if transaction["receiver"].lower() == wallet["address"].lower():
                if wallet["currency_name"] != transaction["currency"]:
                    return
                log.info(f"found transaction ({transaction['hash']})")
                dict(transaction) | {"time": block.time}
                height_transaction = dict(transaction) | {"height": block.height}
                height_transaction = height_transaction | {"time": block.time}
                async_gateway.create_deposit_and_transfer_or_loan(
                    transaction=height_transaction,
                )


def main():
    rabbit.consume(callback=callback)
    rabbit_connection.start_consuming()


if __name__ == "__main__":
    main()
