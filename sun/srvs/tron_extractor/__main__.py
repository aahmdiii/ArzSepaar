import logging
import time
import datetime
import sys

from sun.srvs.tron_extractor.handlers import RMQHandler, TronHandler, WalletRepository
from sun.srvs.tron_extractor.settings import (
    CONFIGS_REDIS_URI,
    CONFIGS_VARIABLE_EXPIRE_IN_MINUTES,
    RABBIT_MQ_QUEUE_TITLE,
    RABBIT_MQ_URL,
    SLEEP_INTERVAL_IN_MINUTES,
    TRON_API_URL,
    CRYPTO_API_URL
)

logger = logging.getLogger("main")
logging.basicConfig(stream=sys.stdout, level=logging.INFO)


def main(
        tron_handler: TronHandler,
        wallet_handler: WalletRepository,
        rabbitmq_handler: RMQHandler,
) -> None:
    while True:
        # 2. get all available wallets
        active_wallets = wallet_handler.get_active_wallets()
        logger.info("Got active wallets...")
        if len(active_wallets) == 0:
            time.sleep(int(SLEEP_INTERVAL_IN_MINUTES))
            continue

        # 1. checking new blocks

        try:
            latest_transactions = tron_handler.get_next_block_transactions()
        except Exception as e:
            if "404" in str(e):
                logger.info("waiting for new block")
                print("waiting for new block")
                time.sleep(int(SLEEP_INTERVAL_IN_MINUTES))
                continue
            raise e

        logger.info("Got latest block transactions...")

        # check active transactions
        successful_transactions = [
            {
                "txId": t["tx_id"],
                "to_address": t["to_address"],
                "value": t["amount"],
                "coin": t["coin"],
                "from_address": t["owner_address"],
                "tx_datetime": t["tx_datetime"],
            }
            for t in latest_transactions if t["to_address"] in active_wallets
        ]

        # 3. send to rabbit queue if wallet was in list
        rabbitmq_handler.enqueue_successful_transactions(
            successful_transactions
        )
        logger.info("Send transactions to rabbitmq...")

        # 4. set block number accomplished
        tron_handler.set_latest_block_number_accomplished()
        logger.info("Update latest block status...")

        # to prevent spamming
        print(datetime.datetime.now())
        time.sleep(SLEEP_INTERVAL_IN_MINUTES)


if __name__ == "__main__":

    logger.info("Building handlers.")

    trn_handler: TronHandler = TronHandler(
        tron_api_address=TRON_API_URL,
        configs_redis_uri=CONFIGS_REDIS_URI,
        config_var_expire_in_min=CONFIGS_VARIABLE_EXPIRE_IN_MINUTES,
    )

    wlt_handler: WalletRepository = WalletRepository(
        crypto_api_url=CRYPTO_API_URL
    )

    rmq_handler: RMQHandler = RMQHandler(
        rabbit_mq_url=RABBIT_MQ_URL, rabbit_mq_queue=RABBIT_MQ_QUEUE_TITLE
    )

    while True:
        try:
            logger.info("Tron extractor starting...")
            main(
                tron_handler=trn_handler,
                wallet_handler=wlt_handler,
                rabbitmq_handler=rmq_handler,
            )

        except KeyError:
            # close connections
            rmq_handler.dispose()
            wlt_handler.dispose()
            logger.error("Terminated app!")

        except Exception as e:
            logger.error(str(e))
