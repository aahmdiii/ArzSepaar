from datetime import (
    datetime,
    timezone,
)
from enum import (
    Enum,
)

import pytz
from backend.types import (
    Block,
    HeightTransaction,
    TimedTransaction,
    TransferAssetBankDeposit,
    WithdrawalTxHash,
)
from typing_extensions import (
    Self,
    TypedDict,
)

from backend.libs.networks.rest import (
    Rest,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)


class InvoiceNotFoundError(Exception):
    pass


class PaymentFilter(TypedDict, total=False):
    limit: int
    offset: int
    currency__network__native_coin__code: str
    due_date__gt: str
    address: str
    expired_at__isnull: str
    received_amount: int


class AsyncGatewayClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )


    def create_conversion_transfer_and_convert(
        self: Self,
        transaction: dict,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "create_conversion_transfer_and_convert",
                "payload": transaction,
            },
        )

    def bank_deposit_binance_withdraw(
        self: Self,
        details: TransferAssetBankDeposit,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "bank_deposit_binance_withdraw",
                "payload": details,
            },
        )

    def bank_deposit_verify_withdraw(self: Self, details: dict) -> None:
        self.rabbit.publish(
            {
                "function": "bank_deposit_verify_withdraw",
                "payload": details,
            },
        )

    def update_convert_and_withdraw_from_htx(
        self: Self,
        conversion_id: str,
        amount: float,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "update_convert_and_withdraw_from_htx",
                "payload": {
                    "conversion_id": conversion_id,
                    "amount": amount,
                },
            },
        )

    def update_conversion_htx_withdraw_id_and_verify_withdraw(
        self: Self,
        htx_withdraw_id: str,
        conversion_id: str,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "update_conversion_htx_withdraw_id_and_verify_withdraw",
                "payload": {
                    "htx_withdraw_id": htx_withdraw_id,
                    "conversion_id": conversion_id,
                },
            },
        )

    def create_htx_withdraw(self: Self, transaction: dict) -> None:
        payload = {
            "hash": transaction["hash"],
            "conversion_id": transaction["conversion_id"],
        }

        self.rabbit.publish(
            {
                "function": "create_htx_withdraw",
                "payload": payload,
            },
        )

    def mark_conversion_failed(self, details: dict):
        self.rabbit.publish(
            {
                "function": "mark_conversion_failed",
                "payload": details,
            },
        )

    def mark_conversion_pending(self, details: dict):
        self.rabbit.publish(
            {
                "function": "mark_conversion_pending",
                "payload": details,
            },
        )

    def create_bank_deposit_withdraw_transaction(
        self: Self,
        transaction: dict,
    ) -> None:
        self.rabbit.publish(
            {
                "function": "create_bank_deposit_withdraw_transaction",
                "payload": transaction,
            },
        )

    def update_kyc_state(self: Self, details: dict) -> None:
        self.rabbit.publish(
            {
                "function": "update_kyc_state",
                "payload": details,
            },
        )

    def update_fiat_payment_status(self: Self, details: dict) -> None:
        self.rabbit.publish(
            {
                "function": "update_fiat_payment_status",
                "payload": details,
            },
        )

    def update_user_chat_id(self: Self, details: dict) -> None:
        self.rabbit.publish(
            {
                "function": "update_user_chat_id",
                "payload": details,
            },
        )

    def create_hook(self: Self, details: dict) -> None:
        self.rabbit.publish(
            {
                "function": "create_hook",
                "payload": details,
            },
        )

    def update_transaction_kyt(self: Self, details: dict) -> None:
        self.rabbit.publish(
            {
                "function": "update_transaction_kyt",
                "payload": details,
            },
        )
