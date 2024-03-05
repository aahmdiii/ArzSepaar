from django.conf import (
    settings,
)

if not hasattr(settings, "SHARED"):
    settings.SHARED = {}

TELEGRAM_BOT_URL = settings.SHARED.get("TELEGRAM_BOT_URL")
