from sun.applications.transporter.settings import (
    RABBIT_MQ_URL,
    RABBIT_MQ_QUEUE_TITLE,
    BANK_ADDRESS,
    BANK_PK,
    BLOCKCHAIN_API_URL,
    TRANSACTIONS_REDIS_URI,
    CRYPTO_API_URL,
    IS_NATIVE,
    FEE_AMOUNT,
    BINANCE_WALLET_ADDRESS,
    CONTRACT_ADDRESS,
    NETWORK_NAME
)
from sun.applications.transporter.handlers import RMQHandler, CryptoAPIHandler, TransactionRepository, BlockchainAPIHandler
import logging
from multiprocessing import Process

logger = logging.getLogger("main")


def blockchain_listener():
    blkchn_handler: BlockchainAPIHandler = BlockchainAPIHandler(
        api_url=BLOCKCHAIN_API_URL,
        transactions_redis_uri=TRANSACTIONS_REDIS_URI,
        crypto_api_url=CRYPTO_API_URL,
        is_native=IS_NATIVE,
        bank_address=BANK_ADDRESS,
        bank_pk=BANK_PK,
        fee_amount=FEE_AMOUNT,
        binanace_wallet_address=BINANCE_WALLET_ADDRESS,
        contract_address=CONTRACT_ADDRESS,
        network_name=NETWORK_NAME,
    )
    blkchn_handler.transaction_sender()


def main(
        rabbitmq_handler: RMQHandler,
):
    proc1 = Process(target=blockchain_listener)
    proc1.start()
    rabbitmq_handler.consume_successful_transactions()


if __name__ == '__main__':

    logger.info("Building handlers.")

    tx_repo: TransactionRepository = TransactionRepository(
        transactions_redis_uri=TRANSACTIONS_REDIS_URI
    )
    cyp_handler: CryptoAPIHandler = CryptoAPIHandler(
        api_url=CRYPTO_API_URL,
        network_name=NETWORK_NAME
    )
    rmq_handler: RMQHandler = RMQHandler(
        rabbit_mq_url=RABBIT_MQ_URL,
        rabbit_mq_queue=RABBIT_MQ_QUEUE_TITLE,
        crypto_api_handler=cyp_handler,
        transaction_repository=tx_repo
    )

    try:
        logger.info("bitcoin extractor starting...")
        main(
            rabbitmq_handler=rmq_handler
        )

    except KeyError as e:
        # close connections
        rmq_handler.dispose()
        logger.error("Terminated app!")

    except Exception as e:
        logger.error(str(e))
