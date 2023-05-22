from time import sleep

from backend.adapters.blockchain import (
    BlockchainAdapter,
)
from backend.adapters.gateway import AsyncGatewayAdapter
from backend.libs.redis import RedisAdapter
from backend.srvs.detector.settings import (
    BLOCK_TIME,
    BLOCKCHAIN_API_URL,
    GATEWAY_QUEUE,
    INTERVAL,
    NETWORK,
    RABBIT_URL,
    REDIS_URL,
)

blockchain = BlockchainAdapter(api_url=BLOCKCHAIN_API_URL)
async_gateway = AsyncGatewayAdapter(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_QUEUE,
)
redis_adapter = RedisAdapter(REDIS_URL)


def main():
    last = redis_adapter.get(NETWORK)

    last_height = 0
    last_time = 0
    if last:
        last_height = last["last_height"]
        last_time = last["last_time"]
    while True:
        block_info = blockchain.get_block()
        height = block_info.height
        time = block_info.time

        blocks = []
        while last_height < height:
            if last_height == 0:
                last_height = height
                last_time = time
            else:
                last_height += 1
                last_time += BLOCK_TIME
                if height == last_height:
                    last_time = time
            blocks.append({
                "time": last_time,
                "height": last_height,
                "network": NETWORK,
            })
        async_gateway.create_block(blocks)
        redis_adapter.set(NETWORK, {
            "last_height": last_height,
            "last_time": last_time,
        })
        sleep(INTERVAL)


if __name__ == "__main__":
    main()
