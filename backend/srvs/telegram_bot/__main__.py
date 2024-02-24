import logging

from telegram import (
    Update,
)
from telegram.ext import (
    Application,
    CommandHandler,
    ContextTypes,
    MessageHandler,
    filters,
)

from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.srvs.telegram_bot.settings import (
    GATEWAY_REQUESTS_QUEUE,
    RABBIT_URL,
    TELEGRAM_BOT_TOKEN,
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)

# Enable logging
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO,
)


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    user_id = context.args[0]
    if not user_id:
        text = "A valid user_id is needed to subscribe to notifier."
        await update.message.reply_text(text)
        return

    chat_id = update.effective_chat.id
    text = f"We will validate your user_id [{user_id}] and notify you."
    await update.message.reply_text(text)

    details = {
        "user_id": user_id,
        "chat_id": chat_id,
    }
    gateway.update_user_chat_id(details)


async def notif(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    chat_id = update.effective_chat.id
    username = update.effective_chat.username
    inp = update.message.text
    text = "No command is permitted here!"
    print(f"chat_id: [{chat_id}] - username: [{username}] -> {inp}")
    await update.message.reply_text(text)


def main() -> None:
    application = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    application.add_handler(CommandHandler(["start", "help"], start))
    application.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, notif))
    application.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
