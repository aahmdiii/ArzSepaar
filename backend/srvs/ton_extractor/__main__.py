from backend.clients.blockchain import (
    BlockchainClient,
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
from backend.srvs.ton_extractor.settings import (
    BLOCKCHAIN_API_URL,
    GATEWAY_QUEUE,
    RABBIT_URL,
    WALLET_QUEUE,
)

CONTRACT_ADDRESSES: dict = {
    "USDTTEP74": "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs",
}
CONTRACT_ADDRESSES_REVERSED: dict = {v: k for k, v in CONTRACT_ADDRESSES.items()}

async_gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_QUEUE,
)
blockchain = BlockchainClient(api_url=BLOCKCHAIN_API_URL)
rabbit = RabbitAdapter(
    url=RABBIT_URL,
    queue=WALLET_QUEUE,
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
                currency = transaction["currency"]
                if not currency:
                    jetton_wallet = blockchain.get_jetton_wallet(
                        transaction["jetton_wallet_address"],
                    )
                    master = jetton_wallet["master"]
                    if master not in CONTRACT_ADDRESSES.values():
                        continue
                    currency = CONTRACT_ADDRESSES_REVERSED[master]
                transaction["currency"] = currency

                if wallet["currency_name"] != transaction["currency"]:
                    return
                log.info(f"found transaction ({transaction['hash']})")

                transaction["payment"] = wallet["payment"]
                transaction["height"] = block.height
                transaction["time"] = block.time
                async_gateway.create_deposit(
                    transaction=transaction,
                )


def main():
    rabbit.consume(callback=callback)


if __name__ == "__main__":
    main()
