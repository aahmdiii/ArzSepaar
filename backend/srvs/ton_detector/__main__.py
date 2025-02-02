from time import (
    sleep,
)

from backend.clients.blockchain import (
    BlockchainClient,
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

from backend.srvs.ton_detector.settings import (
    BLOCKCHAIN_API_URL,
    GATEWAY_QUEUE,
    INTERVAL,
    RABBIT_URL,
    REDIS_EXPIRE_TIME,
    REDIS_URL,
)

blockchain = BlockchainClient(api_url=BLOCKCHAIN_API_URL)
gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_QUEUE,
)
redis = RedisAdapter(REDIS_URL)


def main():
    while True:
        sleep(INTERVAL)
        blocks = blockchain.get_simple_blocks()

        new_blocks = []
        for block in blocks:
            not_exist = redis.set(
                str(block["height"]),
                {},
                expire=REDIS_EXPIRE_TIME,
            )
            if not_exist:
                block["network"] = "TON"
                new_blocks.append(block)

        if not new_blocks:
            log.info("no new block found")
            continue

        gateway.create_block(new_blocks)
        log.info(f"{len(new_blocks)} new blocks have been sent to rabbit.")


if __name__ == "__main__":
    main()
