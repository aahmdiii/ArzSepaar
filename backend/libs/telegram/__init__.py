import asyncio
from decimal import (
    Decimal,
)

from emoji import (
    emojize,
)
from telegram import (
    Bot as TelegramBot,
)
from typing_extensions import (
    Self,
)


class Bot:
    class WithdrawalStatus:
        NEW_APPROVING: str = "NEW_APPROVING"
        AUTOAPPROVE_FAILED: str = "AUTOAPPROVE_FAILED"
        AUTOAPPROVE_DISABLED: str = "AUTOAPPROVE_DISABLED"
        COMPLETED: str = "COMPLETED"

    def __init__(self: Self, token: str) -> None:
        self.bot = TelegramBot(token=token)

    def _send_message(self, text: str, chat_id: str):
        return self.bot.send_message(chat_id=chat_id, text=text)

    def send_withdrawal_notification(
        self,
        reference: str,
        user_email: str,
        shop: str,
        amount: Decimal,
        currency: str,
        address: str,
        chat_id: str,
        status: str,
    ):
        status_text = ""
        match status:
            case "AUTOAPPROVE_FAILED":
                status_text = (
                    f"{emojize(':cross_mark:')} Auto-Approve Failed for Withdrawal:\n"
                )
            case "AUTOAPPROVE_DISABLED":
                status_text = (
                    f"{emojize(':cross_mark:')} This Withdrawal needs approving:\n"
                )
            case "COMPLETED":
                status_text = (
                    f"{emojize(':check_mark_button:')} Withdrawal Completed:\n"
                )

        text = (
            status_text + f"{emojize(':scroll:')} Reference: {reference}\n"
            f"{emojize(':bust_in_silhouette:')} User: {user_email}\n"
            f"{emojize(':shopping_cart:')} Shop: {shop}\n"
            f"{emojize(':coin:')} Amount: {amount} ({currency})\n"
            f"{emojize(':globe_with_meridians:')} Address: {address}"
        )

        self._send_message(text, chat_id)
        asyncio.run(self._send_message(text, chat_id))
