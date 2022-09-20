import json
import logging
import sys
import time

from sun.srvs.bitcoin_extractor.handlers import BitcoinHandler, WalletRepository, RMQHandler
from sun.srvs.bitcoin_extractor.settings import (
    SLEEP_INTERVAL_IN_MINUTES,
    BITCOIN_API_URL,
    RABBIT_MQ_URL,
    RABBIT_MQ_QUEUE_TITLE,
    WALLETS_REDIS_URI,
    CONFIGS_REDIS_URI,
    CONFIGS_VARIABLE_EXPIRE_IN_MINUTES,
    CRYPTO_API_URL,
)

logger = logging.getLogger("main")
logging.basicConfig(stream=sys.stdout, level=logging.INFO)


def main(
        bitcoin_handler: BitcoinHandler,
        wallet_handler: WalletRepository,
        rabbitmq_handler: RMQHandler
):
    while True:
        # 1. checking new blocks
        # latest_transactions = bitcoin_handler.get_latest_block_transactions()
        # for test purpose use get block
        active_wallets = wallet_handler.get_active_wallets()
        if len(active_wallets) == 0:
            logger.info("No Active Wallet")
            continue
        logger.info("Getting transaction block")
        try:
            # 2. get all available wallets

            latest_transactions = bitcoin_handler.get_next_block_transactions()
        except Exception as e:
            if "404" in str(e):
                logger.info("waiting for new block")
                print("waiting for new block")
                time.sleep(int(SLEEP_INTERVAL_IN_MINUTES))
                continue
            raise e



        # check active transactions
        successful_transactions = [
            {
                "txId": t["txid"],
                "to_address": v['addresses'][0],
                "value": v['value'],
                "from_address": t['vin'][0]["addresses"][0],
            }
            for t in latest_transactions for v in t["vout"] if v['addresses'][0] in active_wallets
        ]

        # 3. send to rabbit queue if wallet was in list
        rabbitmq_handler.enqueue_successful_transactions(
            successful_transactions
        )

        # 4. set block number accomplished
        bitcoin_handler.set_latest_block_number_accomplished()

        # to prevent spamming
        time.sleep(int(SLEEP_INTERVAL_IN_MINUTES))


if __name__ == '__main__':

    logger.info("Building handlers.")

    btc_handler: BitcoinHandler = BitcoinHandler(
        bitcoin_api_address=BITCOIN_API_URL,
        configs_redis_uri=CONFIGS_REDIS_URI,
        config_var_expire_in_min=CONFIGS_VARIABLE_EXPIRE_IN_MINUTES
    )

    wlt_handler: WalletRepository = WalletRepository(
        crypto_api_url=CRYPTO_API_URL
    )

    rmq_handler: RMQHandler = RMQHandler(
        rabbit_mq_url=RABBIT_MQ_URL,
        rabbit_mq_queue=RABBIT_MQ_QUEUE_TITLE
    )

    while True:
        try:
            logger.info("bitcoin extractor starting...")
            main(
                bitcoin_handler=btc_handler,
                wallet_handler=wlt_handler,
                rabbitmq_handler=rmq_handler
            )

        except KeyError as e:
            # close connections
            rmq_handler.dispose()
            wlt_handler.dispose()
            logger.error("Terminated app!")

        except Exception as e:
            logger.error(str(e))
