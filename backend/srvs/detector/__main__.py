import datetime

from backend.adapters.blockchain import (
    BlockchainAdapter,
)
from backend.adapters.gateway import AsyncGatewayAdapter
from backend.libs.redis import RedisAdapter
from backend.srvs.detector.settings import (
    BLOCK_TIME,
    BLOCKCHAIN_API_URL,
    GATEWAY_QUEUE,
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
        height = blockchain.get_height()
        while last_height < height:
            if last_height == 0:
                last_height = height
                last_time = int(datetime.datetime.timestamp(datetime.datetime.now()))
            else:
                last_height += 1
                last_time += BLOCK_TIME
            async_gateway.create_block({
                "time": last_time,
                "height": last_height,
                "network": NETWORK,
            })
            redis_adapter.set(NETWORK, {
                "last_height": last_height,
                "last_time": last_time,
            })


if __name__ == "__main__":
    main()
