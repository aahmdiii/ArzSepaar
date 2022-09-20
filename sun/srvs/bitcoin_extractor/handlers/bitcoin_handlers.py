import logging
import sys

import redis
import requests

import enum

logger = logging.getLogger("main")
logging.basicConfig(stream=sys.stdout, level=logging.INFO)


class BlockStatus(enum.Enum):
    PENDING = "pending"
    ACCOMPLISHED = "accomplished"


class BitcoinHandler:
    def __init__(
            self,
            bitcoin_api_address: str,
            configs_redis_uri: str,
            config_var_expire_in_min: int
    ):
        self.bitcoin_api_address = bitcoin_api_address

        # create redis client
        self.rdm = redis.Redis.from_url(url=configs_redis_uri)
        self.config_var_expire = int(config_var_expire_in_min) * 60

        self.block_numbers_template = "block-{}"

        # variables
        self.latest_bock_number: int | None = None

    def get_next_block_transactions(self) -> list[dict]:
        blocks = self.rdm.keys(self.block_numbers_template.format('*'))

        block_number: int = 0

        # if the program has got fresh start
        if blocks is None or len(blocks) == 0:
            # get the latest block number from network
            block_number = self._get_latest_block_number()

        # if latest block already exits in db
        else:
            # get the latest block from redis db
            blocks = {w.decode("utf-8").split('-')[1] for w in blocks}
            block_number = int(max(blocks))
            block_number += 1

        # set block number in redis
        print(block_number)
        logger.info(block_number)
        block_transactions = self._get_block_transactions(block_number)
        self.latest_bock_number = block_number
        self.set_latest_block_number_pending()

        return block_transactions

    def set_latest_block_number_pending(self) -> None:
        self._set_block_number_status_in_db(
            block_number=self.latest_bock_number,
            block_status=BlockStatus.PENDING
        )

    def set_latest_block_number_accomplished(self):
        self._set_block_number_status_in_db(
            block_number=self.latest_bock_number,
            block_status=BlockStatus.ACCOMPLISHED
        )

    def _get_block_transactions(self, block_number: int) -> list[dict]:
        """
        Get the latest block transaction from bitcoin api
        :return: set of completed transactions in bitcoin network
        """

        response = requests.get(
            f"{self.bitcoin_api_address}/"
            f"transactions/?block_id={block_number}"
        )

        if response.status_code == 200:
            return response.json()

        raise Exception(
            f"Cannot connect to bitcoin api. STATUS_CODE={response.status_code}. "
            f"ERROR={response.text}"
        )

    def _get_latest_block_number(self) -> int:
        response = requests.get(
            f"{self.bitcoin_api_address}/blocks/latest/"
        )

        if response.status_code == 200:
            return response.json()["height"]

        raise Exception(
            f"Cannot connect to bitcoin api. STATUS_CODE={response.status_code}. "
            f"ERROR={response.text}"
        )

    def _set_block_number_status_in_db(
            self,
            block_number: int,
            block_status: BlockStatus = BlockStatus.PENDING
    ) -> None:

        self.rdm.setex(
            name=self.block_numbers_template.format(block_number),
            time=self.config_var_expire,
            value=block_status.value.encode(encoding="utf-8"),
        )
