from django.conf import (
    settings,
)

if not hasattr(settings, "AUTH"):
    settings.AUTH = {}

LOGIN_URL = settings.AUTH.get("LOGIN_URL")
SIGNUP_URL = settings.AUTH.get("SIGNUP_URL")
WEBSITE_FIRST_PAGE = settings.AUTH.get("WEBSITE_FIRST_PAGE")
SUPPORT_GROUPS = settings.AUTH.get("SUPPORT_GROUPS")
MERCHANT_LOGIN_REDIRECT_URL = settings.AUTH.get("MERCHANT_LOGIN_REDIRECT_URL")
SUPPORT_LOGIN_REDIRECT_URL = settings.AUTH.get("SUPPORT_LOGIN_REDIRECT_URL")

if not hasattr(settings, "SHARED"):
    settings.SHARED = {}

SUMSUB_APP_TOKEN = settings.SHARED.get("SUMSUB_APP_TOKEN")
SUMSUB_SECRET_KEY = settings.SHARED.get("SUMSUB_SECRET_KEY")
SUMSUB_BASE_URL = settings.SHARED.get("SUMSUB_BASE_URL")
SUMSUB_LEVEL_NAME = settings.SHARED.get("SUMSUB_LEVEL_NAME")
