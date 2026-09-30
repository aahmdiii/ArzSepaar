import urllib.parse

from backend.types import (
    BankTransaction,
    Block,
    BlockTransaction,
    HeightTransaction,
    PrivateTransaction,
    WithdrawTransaction,
)
from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)

BLOCK_NOT_FOUND_STATUS_CODE = 444
BLOCK_NOT_VALIDATED_STATUS_CODE = 445


class BlockNotFoundError(Exception):
    pass


class BlockNotValidatedError(Exception):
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
            if e.errno == BLOCK_NOT_FOUND_STATUS_CODE:
                raise BlockNotFoundError from e
            if e.errno == BLOCK_NOT_VALIDATED_STATUS_CODE:
                raise BlockNotValidatedError from e
            raise e
        return BlockTransaction(dict_=result)

    def get_simple_block(self: Self) -> Block:
        url = "/simple-block/"
        return self.rest.get(url=url)

    def get_simple_blocks(self: Self) -> list[Block]:
        url = "/simple-blocks/"
        return self.rest.get(url=url)

    def send_transaction(self: Self, priv_key: str, transaction: dict) -> dict:
        data = dict(transaction) | {"private_key": priv_key}
        return self.rest.post(url="/transaction/", data=data)

    def delegate(self: Self, priv_key: str, transaction: dict) -> dict:
        data = dict(transaction) | {"private_key": priv_key}
        return self.rest.post(url="/delegate/", data=data)

    def undelegate(self: Self, priv_key: str, transaction: dict) -> dict:
        data = dict(transaction) | {"private_key": priv_key}
        return self.rest.post(url="/undelegate/", data=data)

    def get_balance(self: Self, address: str, currency: str) -> int:
        result = self.rest.get(url=f"/balance/?address={address}&currency={currency}")
        return result["balance"]

    def get_transactions(self: Self, address: str) -> list[HeightTransaction]:
        result = self.rest.get(url=f"/transaction/?address={address}")
        return list(result)

    def get_transaction(self: Self, tx_hash: str) -> list[HeightTransaction]:
        safe_tx_hash = urllib.parse.quote(tx_hash)
        result = self.rest.get(url=f"/transaction/?tx_hash={safe_tx_hash}")
        return list(result)

    def get_fee(self: Self, token: str) -> int:
        result = self.rest.get(url=f"/fee/?token={token}")
        return result["fee"]

    def get_wallet(self: Self) -> dict:
        return self.rest.get(url="/wallet/")

    def post_wallet(self: Self) -> dict:
        return self.rest.post(url="/wallet/")

    def post_change_native_coin(self: Self, address: str, native_coin: str) -> dict:
        return self.rest.patch(url=f"/wallet/{address}", data={
            "native_coin": native_coin,
        })

    def start_workflow(self: Self, data) -> dict:
        return self.rest.post(url="/start-workflow/", data=data)

    def start_withdrawal_workflow(self: Self, data) -> dict:
        return self.rest.post(url="/withdrawal/", data=data)

    def troubleshoot_payment(self: Self, data) -> dict:
        return self.rest.post(url="/troubleshoot-payment/", data=data)

    def get_energy(self, address: str) -> dict:
        result = self.rest.get(url=f"/energy/?address={address}")
        return result

    def get_jetton_wallet(self, jetton_wallet_address):
        result = self.rest.get(url=f"/jetton/?address={jetton_wallet_address}")
        return result

    def get_adjacent_transaction(self, tx_hash):
        safe_tx_hash = urllib.parse.quote(tx_hash)
        result = self.rest.get(url=f"/adjacent-transaction/?tx_hash={safe_tx_hash}")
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

    def send_htx_transaction(self: Self, transaction: dict) -> None:
        self.rabbit.publish(
            {
                "function": "send_htx_transaction",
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

    def delegate(self: Self, transaction: BankTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "send_bank_delegate",
                "payload": transaction,
            },
        )

    def undelegate(self: Self, transaction: BankTransaction) -> None:
        self.rabbit.publish(
            {
                "function": "send_bank_undelegate",
                "payload": transaction,
            },
        )
