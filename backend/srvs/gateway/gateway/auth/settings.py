from django.conf import settings

if not hasattr(settings, "AUTH"):
    settings.AUTH = {}

LOGIN_URL = settings.AUTH.get("LOGIN_URL")
SIGNUP_URL = settings.AUTH.get("SIGNUP_URL")
WEBSITE_FIRST_PAGE = settings.AUTH.get("WEBSITE_FIRST_PAGE")
