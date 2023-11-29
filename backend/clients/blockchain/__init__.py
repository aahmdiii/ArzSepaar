from typing_extensions import Self

from backend.libs.networks.http import HTTPError
from backend.libs.networks.rest import Rest
from backend.libs.rabbit import RabbitAdapter
from backend.types import (
    BankTransaction,
    Block,
    BlockTransaction,
    HeightTransaction,
    PrivateTransaction,
    WithdrawTransaction,
)


class BlockNotFound(Exception):
    pass


class AddressNotFound(Exception):
    pass


class BlockNotValidated(Exception):
    pass


class BlockchainClient:
    def __init__(self: Self, api_url: str) -> None:
        if "http" not in api_url:
            api_url = f"http://{api_url}"

        self.rest = Rest(base_url=api_url)

    def get_height(self: Self) -> int:
        result = self.rest.get(url="/height/")
        return result["height"]

    def get_block(self: Self, height: int = None) -> BlockTransaction:
        try:
            url = "/block/"
            if height:
                url = f"{url}?height={height}"
            result = self.rest.get(url=url)
        except HTTPError as e:
            if e.errno == 444:
                raise BlockNotFound from e
            if e.errno == 445:
                raise BlockNotValidated from e
            raise e
        block = BlockTransaction(dict_=result)

        return block

    def get_simple_block(self: Self) -> Block:
        url = "/simple-block/"
        result = self.rest.get(url=url)
        return result

    def send_transaction(self: Self, priv_key: str, transaction: dict) -> dict:
        data = dict(transaction) | {"private_key": priv_key}
        result = self.rest.post(url="/transaction/", data=data)

        return result

    def get_balance(self: Self, address: str) -> int:
        result = self.rest.get(url=f"/balance/?address={address}")
        return result["balance"]

    def get_transactions(self: Self, address: str) -> list[HeightTransaction]:
        result = self.rest.get(url=f"/transaction/?address={address}")
        return list(result)

    def get_transaction(self: Self, tx_hash: str) -> list[HeightTransaction]:
        result = self.rest.get(url=f"/transaction/{tx_hash}/")
        return list(result)

    def get_fee(self: Self, token: str) -> int:
        result = self.rest.get(url=f"/fee/?token={token}")
        return result["fee"]

    def get_wallet(self: Self) -> dict:
        result = self.rest.get(url="/wallet/?")
        return result


class AsyncBlockchainClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )

    def send_transaction(self: Self, transaction: PrivateTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "send_transaction",
                "payload": transaction,
            },
        )

    def send_binance_transaction(self: Self, transaction: dict) -> None:
        self.rabbit.publish(
            {
                "function": "send_binance_transaction",
                "payload": transaction,
            },
        )

    def send_bank_transaction(self: Self, transaction: BankTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "send_bank_transaction",
                "payload": transaction,
            },
        )

    def send_withdraw_transaction(
            self: Self,
            transaction: WithdrawTransaction,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "send_withdraw_transaction",
                "payload": transaction,
            },
        )

    def send_conversion_transaction(self: Self, transaction: dict) -> None:
        self.rabbit.publish(
            {
                "function": "send_conversion_transaction",
                "payload": transaction,
            },
        )
