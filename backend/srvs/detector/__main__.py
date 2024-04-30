from time import (
    sleep,
)

from backend.clients.blockchain import (
    BlockchainClient,
    BlockNotFoundError,
)
from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs.log import (
    log,
)
from backend.libs.redis import (
    RedisAdapter,
)
from backend.srvs.detector.settings import (
    BLOCK_TIME,
    BLOCKCHAIN_API_URL,
    GATEWAY_QUEUE,
    INTERVAL,
    NETWORK,
    RABBIT_URL,
    REDIS_URL,
    REDIS_EXPIRE_TIME,
)

blockchain = BlockchainClient(api_url=BLOCKCHAIN_API_URL)
gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_QUEUE,
)
redis = RedisAdapter(REDIS_URL)


def main():
    last = redis.get(NETWORK)

    last_height = 0
    last_time = 0
    if last:
        last_height = last["last_height"]
        last_time = last["last_time"]
    while True:
        sleep(INTERVAL)
        try:
            block_info = blockchain.get_simple_block()
        except BlockNotFoundError:
            log.info("Block not found, sleep!")
            continue

        height = block_info["height"]
        time = block_info["time"]
        shard = None

        if ":" in height:
            shard, height = height.split(":")

        height = int(height)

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
            blocks.append(
                {
                    "time": last_time,
                    "height": last_height if not shard else f'{shard}:{last_height}',
                    "network": NETWORK,
                },
            )
            log.info(f"Block {last_height} have been appended.")
        gateway.create_block(blocks)
        redis.set(
            NETWORK,
            {
                "last_height": last_height,
                "last_time": last_time,
            },
            expire=REDIS_EXPIRE_TIME,
        )
        log.info("Blocks have been sent to rabbit.")


if __name__ == "__main__":
    main()
