import logging
from enum import Enum

import redis
import requests

logger = logging.getLogger("main")


class BlockStatus(Enum):
    PENDING: str = "pending"
    ACCOMPLISHED: str = "accomplished"


class TronHandler:
    def __init__(
            self,
            tron_api_address: str,
            configs_redis_uri: str,
            config_var_expire_in_min: int,
    ):
        self.tron_api_address = tron_api_address

        # create redis client
        self.rdm = redis.Redis.from_url(url=configs_redis_uri)
        self.config_var_expire = config_var_expire_in_min * 60

        self.block_numbers_template = "block-{}"

        # variables
        self.latest_bock_number: int | None = None

    def get_next_block_transactions(self) -> list[dict]:
        """
        Get next block with respect to block numbers in redis db
        or in case of fresh start, the latest block in network
        :return: list of transactions
        """
        # get all processed blocks form redis
        blocks_bytes = self.rdm.keys(self.block_numbers_template.format("*"))

        block_number: int

        # if the program has got fresh start
        if len(blocks_bytes) == 0:
            # get the latest block number from network
            block_number = self._get_latest_block_number()

        # if latest block already exits in db
        else:
            # get the latest block from redis db
            blocks = {
                int(w.decode("utf-8").split("-")[1]) for w in blocks_bytes
            }
            block_number = max(blocks)

            # get latest block status
            block_status = self.rdm.get(
                self.block_numbers_template.format(block_number)
            ).decode("utf-8")

            # if latest block is accomplished successfully
            if block_status == BlockStatus.ACCOMPLISHED.value:
                block_number += 1

        logger.info(f"Block Number: {block_number}")

        block_transactions = self._get_block_transactions(block_number)

        # set block number in redis
        self.latest_bock_number = block_number
        self.set_latest_block_number_pending()

        print(block_number)
        return block_transactions

    def set_latest_block_number_pending(self) -> None:
        self._set_block_number_status_in_db(
            block_number=self.latest_bock_number,
            block_status=BlockStatus.PENDING,
        )

    def set_latest_block_number_accomplished(self) -> None:
        self._set_block_number_status_in_db(
            block_number=self.latest_bock_number,
            block_status=BlockStatus.ACCOMPLISHED,
        )

        self.latest_bock_number += 1

    def _get_block_transactions(self, block_number: int) -> list[dict]:
        """
        Get the latest block transaction from tron api
        :return: set of completed transactions in tron network
        """

        response = requests.get(
            f"{self.tron_api_address}/transactions/?block_number={block_number}"
        )

        if response.status_code == 200:
            return response.json()

        raise Exception(
            f"Cannot connect to tron api. STATUS_CODE={response.status_code}. "
            f"ERROR={response.text}"
        )

    def _get_latest_block_number(self) -> int:
        response = requests.get(
            f"{self.tron_api_address}/blocks/latest/number"
        )

        if response.status_code == 200:
            return response.json()["number"]

        raise Exception(
            f"Cannot connect to tron api. STATUS_CODE={response.status_code}. "
            f"ERROR={response.text}"
        )

    def _set_block_number_status_in_db(
            self,
            block_number: int,
            block_status: BlockStatus = BlockStatus.PENDING,
    ) -> None:

        self.rdm.setex(
            name=self.block_numbers_template.format(block_number),
            time=self.config_var_expire,
            value=block_status.value.encode(encoding="utf-8"),
        )
