import asyncio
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


class GatewayClient:
    _currencies = {}
    _networks = {}

    @property
    def currencies(self: Self) -> dict:
        if self._currencies:
            return self._currencies

        currencies = self.get_currencies()
        for currency in currencies:
            self._currencies[currency["name"]] = currency["id"]

        return self._currencies

    @property
    def networks(self: Self) -> dict:
        if self._networks:
            return self._networks

        networks = self.get_networks()
        for network in networks:
            self._networks[network["network_code"]] = network["id"]

        return self._networks

    def __init__(self: Self, api_url: str) -> None:
        self.rest = Rest(base_url=api_url)

    def get_currencies(self: Self) -> list:
        url = "currencies/?limit=1000"
        resp = self.rest.get(url=url)

        return resp["results"]

    def get_networks(self: Self) -> list:
        url = "networks/?limit=1000"
        resp = self.rest.get(url=url)

        return resp["results"]

    class TransactionType(Enum):
        DEPOSIT = "DEPOSIT"
        DELEGATE = "DELEGATE"
        COLLECT = "COLLECT"
        RECLAIM = "RECLAIM"

    def _create_transaction(
        self: Self,
        type_: TransactionType,
        transaction: HeightTransaction,
    ) -> dict:
        currency_name = transaction["currency"]
        height = transaction.get("height")
        fee = transaction.get("fee")
        payment = transaction.get("payment")
        currency_id = self.currencies[currency_name]
        block_date = str(
            datetime.fromtimestamp(
                transaction["time"],
                tz=timezone.utc,
            ),
        )
        data = {
            "transaction_hash": transaction["hash"],
            "sender": transaction["sender"],
            "receiver": transaction["receiver"],
            "amount": transaction["amount"],
            "currency": currency_id,
            "block_date": block_date,
            "type": type_.value,
            "height": height,
            "fee": fee,
            "payment": payment,
        }
        return self.rest.post(
            url="transactions/",
            data=data,
        )

    def _create_block(
        self: Self,
        block: Block,
    ) -> dict:
        network_name = block["network"]
        network_id = self.networks[network_name]
        block_date = str(datetime.fromtimestamp(block["time"], pytz.UTC))
        data = {
            "height": block["height"],
            "date": block_date,
            "network": network_id,
        }
        return self.rest.post(
            url="blocks/",
            data=data,
        )

    def create_deposit(self: Self, transaction: HeightTransaction) -> dict:
        return self._create_transaction(
            self.TransactionType.DEPOSIT,
            transaction,
        )

    def collect_or_delegate(self: Self, payment_id: str) -> dict:
        return self.rest.post(url=f"payments/{payment_id}/collect-or-delegate/")

    def collect(self: Self, payment_id: str) -> dict:
        return self.rest.post(url=f"payments/{payment_id}/collect/")

    def convert(self: Self, conversion_id: str, transfer_id: str) -> dict:
        return self.rest.post(
            url=f"conversions/{conversion_id}/convert/",
            data={
                "transfer_id": transfer_id,
            },
        )

    def reclaim(self: Self, payment_id: str) -> dict:
        return self.rest.post(url=f"payments/{payment_id}/reclaim/")

    def create_collect(self: Self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(
            self.TransactionType.COLLECT,
            transaction,
        )

    def create_conversion_transfer(self: Self, transaction: dict) -> dict:
        return self.rest.post(
            url=f"conversions/{transaction['conversion_id']}/"
            "create-conversion-transfer/",
            data=transaction,
        )

    def create_delegate(self: Self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(
            self.TransactionType.DELEGATE,
            transaction,
        )

    def create_reclaim(self: Self, transaction: TimedTransaction) -> dict:
        return self._create_transaction(
            self.TransactionType.RECLAIM,
            transaction,
        )

    def create_htx_withdraw(self: Self, transaction: dict) -> dict:
        return self.rest.post(
            url=f"conversions/{transaction['conversion_id']}/" "create-htx-withdraw/",
            data=transaction,
        )

    def update_converted(self: Self, payload: dict) -> None:
        self.rest.post(
            url=f"conversions/{payload['conversion_id']}/" "update-converted/",
            data={
                "converted_amount": payload["amount"],
            },
        )

    def update_htx_withdraw_id_and_verify(
        self: Self,
        payload: dict,
    ) -> None:
        self.rest.post(
            url=f"conversions/{payload['conversion_id']}/"
            "update-htx-withdraw-id-and-verify/",
            data={
                "htx_withdraw_id": payload["htx_withdraw_id"],
            },
        )

    def create_block(self: Self, block: Block) -> dict:
        return self._create_block(block)

    def validate_withdrawal(
        self: Self,
        *,
        withdrawal_id: str,
        external_reference: str,
        transaction_hash: str,
    ) -> dict:
        url = f"withdrawal/{withdrawal_id}/validate/"
        data = {
            "external_reference": external_reference,
            "transaction_hash": transaction_hash,
            "delivered_at": datetime.now(
                tz=timezone.utc,
            ).strftime("YYYY-MM-DDThh:mm:00"),
        }
        return self.rest.post(url=url, data=data)

    def update_expired_payments(self: Self) -> None:
        url = "payments/update-expired-date/"
        self.rest.post(url=url)

    def update_fees(self: Self) -> None:
        self.rest.post(url="currencies/update-fees/")

    def update_fiat_availability(self: Self) -> None:
        self.rest.post(url="currencies/update-fiat-availability/")

    def update_prices(self: Self) -> None:
        self.rest.post(url="coins/update-prices/")

    def update_balances(self: Self) -> None:
        self.rest.post(url="networks/update-balances/")

    def send_subscription_customer_emails(self: Self) -> None:
        self.rest.post(url="subscription-customers/send-email/")

    def bank_deposit_binance_withdraw(
        self: Self,
        *,
        bank_deposit_id: str,
        amount: float,
    ) -> None:
        url = f"bank-deposits/{bank_deposit_id}/binance-withdraw/"
        data = {"amount": amount}
        self.rest.post(url=url, data=data)

    def bank_deposit_verify_withdraw(
        self: Self,
        *,
        bank_deposit_id: str,
        binance_withdraw_id: str,
    ) -> None:
        url = f"bank-deposits/{bank_deposit_id}/varify-withdraw/"
        data = {"binance_withdraw_id": binance_withdraw_id}
        self.rest.post(url=url, data=data)

    def create_bank_deposit_withdraw_transaction(
        self: Self,
        *,
        bank_deposit_id: str,
        transaction: dict,
    ) -> dict:
        return self.rest.post(
            url=f"bank-deposits/{bank_deposit_id}/create-transaction/",
            data=transaction,
        )

    def update_withdrawal_tx_hash(
        self: Self,
        *,
        withdrawal_id: str,
        transaction_hash: str,
    ) -> None:
        url = f"withdrawals/{withdrawal_id}/update-withdrawal-tx-hash/"
        data = {"transaction_hash": transaction_hash}
        self.rest.post(url=url, data=data)

    def mark_withdrawal_failed(self: Self, *, withdrawal_id: str) -> None:
        url = f"withdrawals/{withdrawal_id}/mark-withdrawal-failed/"
        self.rest.post(url=url, data={})

    def mark_withdrawal_pending(self: Self, *, withdrawal_id: str) -> None:
        url = f"withdrawals/{withdrawal_id}/mark-withdrawal-pending/"
        self.rest.post(url=url, data={})

    def htx_withdraw(self: Self, conversion_id: str) -> dict:
        return self.rest.post(
            url=f"conversions/{conversion_id}/htx-withdraw/",
        )

    def mark_conversion_failed(self, *, conversion_id: str) -> None:
        url = f"conversions/{conversion_id}/mark-conversion-failed/"
        self.rest.post(url=url, data={})

    def mark_conversion_pending(self, *, conversion_id: str) -> None:
        url = f"conversions/{conversion_id}/mark-conversion-pending/"
        self.rest.post(url=url, data={})

    def update_kyc_state(self: Self, details: dict) -> None:
        self.rest.post(url="users/update-kyc-state/", data=details)

    def update_fiat_payment_status(self: Self, details: dict) -> None:
        self.rest.post(url="fiat-payments/update-status/", data=details)

    def update_user_chat_id(self: Self, user_id: str, chat_id: str) -> None:
        details = {
            "chat_id": chat_id,
        }
        self.rest.post(url=f"users/{user_id}/update-user-chatid/", data=details)

    def create_hook(self: Self, details: dict) -> None:
        self.rest.post(url="hooks/", data=details)

    def update_transaction_kyt(self: Self, *, tx_id: str, details: dict) -> None:
        self.rest.post(url=f"transactions/{tx_id}/update-kyt/", data=details)


class AsyncGatewayClient:
    def __init__(self: Self, rabbit_url: str, queue: str) -> None:
        self.rabbit = RabbitAdapter(
            url=rabbit_url,
            queue=queue,
        )
        self._loop = asyncio.new_event_loop()

    def create_deposit(
        self: Self,
        transaction: HeightTransaction,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_deposit",
                    "payload": transaction,
                },
            ),
        )

    def create_collect_and_reclaim(
        self: Self,
        transaction: TimedTransaction,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_collect_and_reclaim",
                    "payload": transaction,
                },
            ),
        )

    def create_delegate_and_collect(
        self: Self,
        transaction: TimedTransaction,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_delegate_and_collect",
                    "payload": transaction,
                },
            ),
        )

    def create_reclaim(self: Self, transaction: TimedTransaction) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_reclaim",
                    "payload": transaction,
                },
            ),
        )

    def create_collect_and_convert_and_reclaim(
        self: Self,
        transaction: dict,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_collect_and_convert_and_reclaim",
                    "payload": transaction,
                },
            ),
        )

    def create_conversion_transfer_and_convert(
        self: Self,
        transaction: dict,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_conversion_transfer_and_convert",
                    "payload": transaction,
                },
            ),
        )

    def create_block(self: Self, block: [Block]) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_block",
                    "payload": block,
                },
            ),
        )

    def bank_deposit_binance_withdraw(
        self: Self,
        details: TransferAssetBankDeposit,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "bank_deposit_binance_withdraw",
                    "payload": details,
                },
            ),
        )

    def bank_deposit_verify_withdraw(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "bank_deposit_verify_withdraw",
                    "payload": details,
                },
            ),
        )

    def update_withdrawal_tx_hash(
        self: Self,
        details: WithdrawalTxHash,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_withdrawal_tx_hash",
                    "payload": details,
                },
            ),
        )

    def mark_withdrawal_failed(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "mark_withdrawal_failed",
                    "payload": details,
                },
            ),
        )

    def mark_withdrawal_pending(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "mark_withdrawal_pending",
                    "payload": details,
                },
            ),
        )

    def update_convert_and_withdraw_from_htx(
        self: Self,
        conversion_id: str,
        amount: float,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_convert_and_withdraw_from_htx",
                    "payload": {
                        "conversion_id": conversion_id,
                        "amount": amount,
                    },
                },
            ),
        )

    def update_conversion_htx_withdraw_id_and_verify_withdraw(
        self: Self,
        htx_withdraw_id: str,
        conversion_id: str,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_conversion_htx_withdraw_id_and_verify_withdraw",
                    "payload": {
                        "htx_withdraw_id": htx_withdraw_id,
                        "conversion_id": conversion_id,
                    },
                },
            ),
        )

    def create_htx_withdraw(self: Self, transaction: dict) -> None:
        payload = {
            "hash": transaction["hash"],
            "conversion_id": transaction["conversion_id"],
        }
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_htx_withdraw",
                    "payload": payload,
                },
            ),
        )

    def mark_conversion_failed(self, details: dict):
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "mark_conversion_failed",
                    "payload": details,
                },
            ),
        )

    def mark_conversion_pending(self, details: dict):
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "mark_conversion_pending",
                    "payload": details,
                },
            ),
        )

    def create_bank_deposit_withdraw_transaction(
        self: Self,
        transaction: dict,
    ) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_bank_deposit_withdraw_transaction",
                    "payload": transaction,
                },
            ),
        )

    def update_kyc_state(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_kyc_state",
                    "payload": details,
                },
            ),
        )

    def update_fiat_payment_status(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_fiat_payment_status",
                    "payload": details,
                },
            ),
        )

    def update_user_chat_id(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_user_chat_id",
                    "payload": details,
                },
            ),
        )

    def create_hook(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "create_hook",
                    "payload": details,
                },
            ),
        )

    def update_transaction_kyt(self: Self, details: dict) -> None:
        self._loop.run_until_complete(
            self.rabbit.publish(
                {
                    "function": "update_transaction_kyt",
                    "payload": details,
                },
            ),
        )
