import ipaddress
import logging
import re
from pathlib import (
    Path,
)

from django.core.exceptions import (
    ImproperlyConfigured,
)
from environs import (
    Env,
)

env = Env()
env.read_env()

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent

# Security
DEBUG = env.bool("DEBUG", default=False)
GATEWAY_TYPE = env.str("GATEWAY_TYPE", "PUBLIC")
SECRET_KEY = env.str(
    "SECRET_KEY",
    default="NLzN1V2y3NKf6kMt1NuV9dFobI2e4d5j6i9p1yXkVFLmF4fErgsJ2",
)
ALLOWED_HOSTS_LIST = env.list("ALLOWED_HOSTS", default=[])
ALLOWED_HOSTS = [
    "localhost",
    "gateway",
    "127.0.0.1",
    *ALLOWED_HOSTS_LIST,
]

# CSRF
DISABLE_CSRF = env.bool("DISABLE_CSRF", default=False)
CSRF_COOKIE_DOMAIN = env.str("CSRF_COOKIE_DOMAIN", default="localhost")
CSRF_TRUSTED_ORIGINS_LIST = (env.list("CSRF_TRUSTED_ORIGINS", default=[]),)
CSRF_TRUSTED_ORIGINS = []
for HOST in ALLOWED_HOSTS:  # We add all hosts in ALLOWED_HOSTS
    CSRF_TRUSTED_ORIGINS.append(f"http://{HOST}")
    CSRF_TRUSTED_ORIGINS.append(f"https://{HOST}")
CSRF_TRUSTED_ORIGINS += CSRF_TRUSTED_ORIGINS_LIST[0]

# CORS
CORS_ALLOW_CREDENTIALS = True
DISABLE_CORS = env.bool("DISABLE_CORS", default=False)
if DISABLE_CORS:
    CORS_ALLOW_ALL_ORIGINS = True
else:
    CORS_ALLOWED_ORIGINS = CSRF_TRUSTED_ORIGINS

# X-Content-Type-Options
DISABLE_CONTENT_TYPES = env.bool("DISABLE_CONTENT_TYPES", default=False)
SECURE_CONTENT_TYPE_NOSNIFF = not DISABLE_CONTENT_TYPES

# Strict Transport Security
DISABLE_HSTS = env.bool("DISABLE_HSTS", default=False)
if not DISABLE_HSTS:
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_SECONDS = 60 * 60 * 24 * 30  # one month

# Content Security Policy
DISABLE_CSP = env.bool("DISABLE_CSP", default=False)
if not DISABLE_CSP:
    CSP_ORIGINS_LIST = tuple(env.list("CSP_ORIGINS", default=[]))
    CSP_TRUSTED_ORIGINS = CSP_ORIGINS_LIST + tuple(CSRF_TRUSTED_ORIGINS)
    CSP_DEFAULT_SRC = ("'self'", *CSP_TRUSTED_ORIGINS)
    CSP_CONFIG = (*CSP_DEFAULT_SRC, "'unsafe-inline'")
    CSP_STYLE_SRC = (*CSP_CONFIG,)
    CSP_SCRIPT_SRC = (*CSP_CONFIG,)
    CSP_FRAME_SRC = (*CSP_CONFIG,)
    CSP_FONT_SRC = (*CSP_CONFIG,)
    CSP_IMG_SRC = (*CSP_CONFIG,)
    CSP_SCRIPT_SRC_ELEM = (*CSP_CONFIG,)
    CSP_OBJECT_SRC = (*CSP_CONFIG,)
    CSP_WORKER_SRC = (*CSP_CONFIG, "blob:")

# Clickjacking
DISABLE_FRAME = env.bool("DISABLE_FRAME", default=False)
if not DISABLE_FRAME:
    X_FRAME_OPTIONS = "DENY"

# Referrer Policy
DISABLE_REFERRER = env.bool("DISABLE_REFERRER", default=False)
SECURE_REFERRER_POLICY = None if DISABLE_REFERRER else "same-origin"

# Permissions Policy
DISABLE_PERMISSION = env.bool("DISABLE_PERMISSION", default=False)
if not DISABLE_PERMISSION:
    PERMISSIONS_POLICY = {
        "accelerometer": [],
        "ambient-light-sensor": [],
        "autoplay": [],
        "camera": [],
        "display-capture": [],
        "document-domain": [],
        "encrypted-media": [],
        "fullscreen": [],
        "geolocation": [],
        "gyroscope": [],
        "interest-cohort": [],
        "magnetometer": [],
        "microphone": [],
        "midi": [],
        "payment": [],
        "usb": [],
    }

# Application definition
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "django_filters",
    "corsheaders",
    "drf_spectacular",
    "view_table",
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    "allauth_2fa",
    "django_otp",
    "django_otp.plugins.otp_totp",
    "django_otp.plugins.otp_static",
    "phonenumber_field",
    "backend.srvs.gateway.core",
    "turnstile",
    # "easyaudit",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django_permissions_policy.PermissionsPolicyMiddleware",
    "django_otp.middleware.OTPMiddleware",
    "allauth.account.middleware.AccountMiddleware",
    "allauth_2fa.middleware.AllauthTwoFactorMiddleware",
    # "easyaudit.middleware.easyaudit.EasyAuditMiddleware",
    "backend.srvs.gateway.core.middleware.ExceptionLoggerMiddleware",
]
if not DISABLE_CSP:
    MIDDLEWARE += ["csp.middleware.CSPMiddleware"]
if not DISABLE_FRAME:
    MIDDLEWARE += ["django.middleware.clickjacking.XFrameOptionsMiddleware"]

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [
            BASE_DIR / "auth" / "templates",
        ],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "backend.srvs.gateway.auth.context_processors.site_settings",
            ],
        },
    },
]
STATICFILES_DIRS = [
    BASE_DIR / "auth" / "static",
]
STATIC_URL = env.str("STATIC_URL", default="/static/")
STATIC_ROOT = "build/"
ROOT_URLCONF = "backend.srvs.gateway.urls"
WSGI_APPLICATION = "backend.srvs.gateway.wsgi.application"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Debug Toolbar Configuration
ENABLE_DEBUG_TOOLBAR = env.bool("ENABLE_DEBUG_TOOLBAR", default=False)
if ENABLE_DEBUG_TOOLBAR and DEBUG:
    INSTALLED_APPS += ["debug_toolbar"]
    MIDDLEWARE += [
        "debug_toolbar.middleware.DebugToolbarMiddleware",
    ]
    INTERNAL_IPS = [
        "127.0.0.1",
        *ALLOWED_HOSTS_LIST,
    ]

# Database
DB: str = env.str("DATABASES_BACKEND", default="postgres")
match DB:
    case "sqlite":
        DATABASES = {
            "default": {
                "ENGINE": "django.db.backends.sqlite3",
                "NAME": BASE_DIR / "db.sqlite3",
            },
        }
    case "postgres":
        DATABASES = {
            "default": {
                "ENGINE": "django.db.backends.postgresql_psycopg2",
                "NAME": env.str("DATABASES_NAME", default="gateway"),
                "USER": env.str("DATABASES_USER"),
                "PASSWORD": env.str("DATABASES_PASSWORD"),
                "HOST": env.str("DATABASES_HOST", default="127.0.0.1"),
                "PORT": env.int("DATABASES_PORT", default=5432),
            },
        }

# Internationalization
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_L10N = True
USE_TZ = True

def _cidr_list(name: str) -> list:
    """Comma-separated CIDRs from env; empty items dropped, invalid ones fail."""
    cidrs = [item.strip() for item in env.list(name, default=[]) if item.strip()]
    for cidr in cidrs:
        try:
            ipaddress.ip_network(cidr, strict=False)
        except ValueError as exc:
            message = f"{name}: {cidr!r} is not an IP network"
            raise ImproperlyConfigured(message) from exc
    return cidrs


def _check_header_name(name: str, value: str) -> None:
    # Letters, digits and dashes only: runserver drops headers containing "_".
    if value and not re.fullmatch(r"[A-Za-z0-9-]+", value):
        message = f"{name} may contain only letters, digits and dashes: {value!r}"
        raise ImproperlyConfigured(message)


# Client IP behind proxies (backend.srvs.gateway.core.utils.client_ip).
# X-Forwarded-For is read right to left: hops in these ranges are our own proxies
# (istio sidecar, ingress, nodes); a Cloudflare hop hands over to
# CF-Connecting-IP; the first other hop is the client. Empty = built-in defaults:
# RFC 1918 + ULA, and https://www.cloudflare.com/ips/. Loopback (127.0.0.0/8,
# ::1, incl. the istio sidecar 127.0.0.6) is always trusted on top of these.
TRUSTED_PROXY_CIDRS = _cidr_list("TRUSTED_PROXY_CIDRS")
# Added on top of TRUSTED_PROXY_CIDRS: only a forwarder that overwrites
# X-Forwarded-For with the real client address. Never an L4 load balancer.
EXTRA_TRUSTED_PROXY_CIDRS = _cidr_list("EXTRA_TRUSTED_PROXY_CIDRS")
CLOUDFLARE_IP_CIDRS = _cidr_list("CLOUDFLARE_IP_CIDRS")
# Proof that a request went through our zone: a Transform Rule sets
# CF_ORIGIN_SECRET_HEADER: CF_ORIGIN_SECRET (a trusted forwarder must send it
# too). When set, IP gates accept CF-Connecting-IP only with a matching secret
# and reject everything else. Unset = rely on Authenticated Origin Pulls on the
# istio gateway (a Cloudflare source IP alone proves nothing). Change both
# values together (one helm / Vault change).
CF_ORIGIN_SECRET_HEADER = env.str("CF_ORIGIN_SECRET_HEADER", "").strip()
CF_ORIGIN_SECRET = env.str("CF_ORIGIN_SECRET", "")
if bool(CF_ORIGIN_SECRET_HEADER) != bool(CF_ORIGIN_SECRET):
    raise ImproperlyConfigured(
        "Set both CF_ORIGIN_SECRET_HEADER and CF_ORIGIN_SECRET, or neither.",
    )
_check_header_name("CF_ORIGIN_SECRET_HEADER", CF_ORIGIN_SECRET_HEADER)
# legacy: django-ipware (left-most X-Forwarded-For) decides, as before;
# shadow: legacy decides, differences with client_ip() are logged as
#         client_ip_shadow_mismatch;
# enforce: client_ip() decides.
CLIENT_IP_MODE = env.str("CLIENT_IP_MODE", "shadow").strip().lower()
if CLIENT_IP_MODE not in ("legacy", "shadow", "enforce"):
    raise ImproperlyConfigured(
        f"CLIENT_IP_MODE must be legacy, shadow or enforce, not {CLIENT_IP_MODE!r}.",
    )
if CLIENT_IP_MODE == "enforce" and not CF_ORIGIN_SECRET:
    logging.getLogger(__name__).warning(
        "CLIENT_IP_MODE=enforce without CF_ORIGIN_SECRET: CF-Connecting-IP is "
        "trusted by source range only; Authenticated Origin Pulls must be on.",
    )

# Django Rest Framework
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
    ],
    "DEFAULT_PAGINATION_CLASS": ("rest_framework.pagination.LimitOffsetPagination"),
    "PAGE_SIZE": 10,
    "DEFAULT_THROTTLE_CLASSES": [
        "backend.srvs.gateway.core.throttling.ScopedRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "public": f"{env.int('PUBLIC_RATE_LIMIT', 1)}/min",
        "merchant": f"{env.int('MERCHANT_RATE_LIMIT', 3)}/min",
        "support": f"{env.int('SUPPORT_RATE_LIMIT', 5)}/min",
    },
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "backend.srvs.gateway.core.exceptions.handler",
}
if DEBUG:
    REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"] += [
        "rest_framework.authentication.BasicAuthentication",
    ]
else:
    REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"] = [
        "rest_framework.renderers.JSONRenderer",
    ]
if DISABLE_CSRF and DEBUG:
    REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"] += [
        ("backend.srvs.gateway.core.authentication.CsrfExemptSessionAuthentication"),
    ]
else:
    REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"] += [
        "rest_framework.authentication.SessionAuthentication",
    ]
REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"] += [
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
]
with open(
        BASE_DIR / "core" / "templates" / "swagger" / "description.html",
) as f:
    description = f.read()

# OpenAPI/Swagger
SPECTACULAR_SETTINGS = {
    "TITLE": "ArzSepaar API",
    "DESCRIPTION": description,
    "VERSION": "2.0.34",
    "SERVE_INCLUDE_SCHEMA": True,
    "SERVE_PUBLIC": True,
    "REDOC_DIST": "https://cdn.jsdelivr.net/npm/redoc@2.5.4",
    "POSTPROCESSING_HOOKS": [
        "backend.srvs.gateway.core.utils.human_readable_operation_ids",
    ],
    "SERVERS": [
        {
            "url": "",
            "variables": {
                "protocol": {
                    "enum": ["http", "https"],
                    "default": "https",
                },
            },
        },
    ],
}

# Authentication
AUTH_USER_MODEL = "core.User"
ACCOUNT_AUTHENTICATION_METHOD = "email"
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_UNIQUE_EMAIL = True
ACCOUNT_USERNAME_REQUIRED = False
ACCOUNT_LOGOUT_ON_GET = True
ACCOUNT_EMAIL_VERIFICATION = "mandatory"
ACCOUNT_PREVENT_ENUMERATION = False
ACCOUNT_EMAIL_CONFIRMATION_EXPIRE_DAYS = 1 / 12  # 2 hour
ACCOUNT_ADAPTER = "backend.srvs.gateway.auth.adapter.AccountAdapter"
SOCIALACCOUNT_ADAPTER = "backend.srvs.gateway.auth.adapter.SocialAccountAdapter"
ACCOUNT_FORMS = {
    "login": "backend.srvs.gateway.auth.forms.UserLoginForm",
    "reset_password": "backend.srvs.gateway.auth.forms.UserResetPasswordForm",
}
ACCOUNT_DEFAULT_HTTP_PROTOCOL = "https"

# Two-factor authentication (django-otp).
#
# Do not persist the client's time offset into TOTPDevice.drift. With the
# default (True) a single late submission is stored as a permanent offset:
# the accepted window becomes [drift - tolerance, drift + tolerance], which
# never covers 0 again, so the device rejects fresh codes indefinitely.
OTP_TOTP_SYNC = False

# Accepted window for a TOTP code, in 30-second steps. django-otp keeps this
# per device with a default of 1; two steps absorb both clock skew on the
# phone and the time a person needs to type the code in.
OTP_TOTP_DEFAULT_TOLERANCE = env.int("OTP_TOTP_DEFAULT_TOLERANCE", 2)

# django-otp delays every retry by `2 ** (failures - 1)` seconds with no upper
# bound, so a device that accumulated failures stays locked for hours. Cap the
# exponent: 5 failures means at most 16 seconds between attempts.
OTP_MAX_THROTTLING_FAILURE_COUNT = env.int("OTP_MAX_THROTTLING_FAILURE_COUNT", 5)

ALLAUTH_2FA_FORMS = {
    "authenticate": "backend.srvs.gateway.auth.forms.ArzSepaarTOTPAuthenticateForm",
}

SOCIALACCOUNT_LOGIN_ON_GET = True
SOCIALACCOUNT_PROVIDERS = {
    "google": {
        "SCOPE": [
            "profile",
            "email",
        ],
        "APP": {
            "client_id": env.str("GOOGLE_OAUTH_CLIENT_ID", ""),
            "secret": env.str("GOOGLE_OAUTH_CLIENT_SECRET", ""),
            "key": "",
        },
        "AUTH_PARAMS": {
            "access_type": "online",
        },
    },
}
LOGIN_URL = env.str("LOGIN_URL", "/login/")
SIGNUP_URL = env.str("SIGNUP_URL", "/signup/")
WEBSITE_FIRST_PAGE = env.str("WEBSITE_FIRST_PAGE", "/")
LOGOUT_REDIRECT_URL = env.str("LOGOUT_REDIRECT_URL", WEBSITE_FIRST_PAGE)
if not DEBUG:
    AUTH_PASSWORD_VALIDATORS = [
        {
            "NAME": (
                "django.contrib.auth.password_validation."
                "UserAttributeSimilarityValidator"
            ),
        },
        {
            "NAME": ("django.contrib.auth.password_validation.MinimumLengthValidator"),
        },
        {
            "NAME": ("django.contrib.auth.password_validation.CommonPasswordValidator"),
        },
        {
            "NAME": (
                "django.contrib.auth.password_validation.NumericPasswordValidator"
            ),
        },
    ]
SESSION_COOKIE_DOMAIN = env.str("SESSION_COOKIE_DOMAIN", "localhost")

# Email
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_USE_TLS = True
EMAIL_HOST = env.str("EMAIL_HOST")
EMAIL_HOST_USER = env.str("EMAIL_HOST_USER")
# The visible sender may differ from the SMTP login. The Google Workspace SMTP
# relay authenticates with one service mailbox but allows sending from any
# address of the domain, so the From address is configured on its own.
DEFAULT_FROM_EMAIL = env.str("DEFAULT_FROM_EMAIL", default=EMAIL_HOST_USER)
# Mailbox that receives "Contact us" requests. They used to go to the sending
# mailbox itself, which is not monitored by anyone.
SUPPORT_INBOX = env.str("SUPPORT_INBOX", default=DEFAULT_FROM_EMAIL)
EMAIL_HOST_PASSWORD = env.str("EMAIL_HOST_PASSWORD")
EMAIL_PORT = env.int("EMAIL_PORT")
EMAIL_TIMEOUT = env.int("EMAIL_TIMEOUT", 2)

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": env.str("REDIS_URL", "redis://redis:6379"),
    },
}

# Apps
API = {
    "RABBIT_URL": env.str("RABBIT_URL"),
    "WITHDRAW_RABBIT_QUEUE": env.str("WITHDRAW_RABBIT_QUEUE"),
    "HOOKER_QUEUE": env.str("HOOKER_QUEUE"),
    "BINANCE_QUEUE": env.str("BINANCE_QUEUE"),
    "COIN_MARKET_CAP_SECRET_KEY": env.str("COIN_MARKET_CAP_SECRET_KEY"),
    "FAKE_WALLET": env.bool("FAKE_WALLET", False),
    "DISABLE_WITHDRAW": env.bool("DISABLE_WITHDRAW", False),
    "TEST_ENVIRONMENT_TOKEN_AUTHENTICATION": env.str(
        "TEST_ENVIRONMENT_TOKEN_AUTHENTICATION",
    ),
    "BINANCE_API_URL": env.str("BINANCE_API_URL"),
    "HTX_API_URL": env.str("HTX_API_URL", ""),
    "HTX_QUEUE": env.str("HTX_QUEUE", "htx-requests"),
    "MIN_CONVERTABLE_AMOUNT": env.int("MIN_CONVERTABLE_AMOUNT", 30),
    "MIN_BANK_DEPOSIT_AMOUNT": env.int("MIN_BANK_DEPOSIT_AMOUNT", 10),
    "MAX_NUM_SHOPS": env.int("MAX_NUM_SHOPS", 10),
    "MAX_NUM_REFERRAL_LINKS": env.int("MAX_NUM_REFERRAL_LINKS", 20),
    "OTP_REQUIRED": env.bool("OTP_REQUIRED", True),
    "IP_REQUIRED": env.bool("IP_REQUIRED", True),
    "LIVE_COIN_WATCH_API_URL": env.str(
        "LIVE_COIN_WATCH_API_URL",
        "https://api.livecoinwatch.com/",
    ),
    "LIVE_COIN_WATCH_API_KEY": env.str("LIVE_COIN_WATCH_API_KEY"),
    "ADDRESS_API_URL": env.str(
        "ADDRESS_API_URL",
        "address-api",
    ),
    "CHECKOUT_SUBSCRIPTION_URL": env.str("CHECKOUT_SUBSCRIPTION_URL"),
    "REGEX_VALIDATOR_STRING": env.str(
        "REGEX_VALIDATOR_STRING",
        r"^[a-zA-Z0-9-]{1,20}$",
    ),
    "SHOP_NAME_REGEX_VALIDATOR_STRING": env.str(
        "SHOP_NAME_REGEX_VALIDATOR_STRING",
        r"^[\w+ ]{1,20}$",
    ),
    "PAYMENT_EXPIRATION": env.int("PAYMENT_EXPIRATION", 1200),
    "MAX_ESTIMATED_AMOUNT": env.int("MAX_ESTIMATED_AMOUNT", 1000),
    "HOTWALLET_AUTOWITHDRAW_LIMIT": env.int("HOTWALLET_AUTOWITHDRAW_LIMIT", 5000),
    "TELEGRAM_BOT_TOKEN": env.str("TELEGRAM_BOT_TOKEN", "INVALID_TOKEN"),
    "NOTIFY_GROUP": env.str("NOTIFY_GROUP", "support"),
    "DISABLE_KYT": env.bool("DISABLE_KYT", False),
    "CRYSTAL_REQUESTS_QUEUE": env.str("CRYSTAL_REQUESTS_QUEUE", "crystal-requests"),
    "CRYSTAL_RISK_DECIMAL": env.int("CRYSTAL_RISK_DECIMAL", 10000),
    "KYT_MAX_ACCEPTABLE_RISK_SCORE": env.float(
        "KYT_MAX_ACCEPTABLE_RISK_SCORE",
        0.3,
    ),
    "TROUBLESHOOT_MINIMUM_TIMELIMIT": env.int("TROUBLESHOOT_MINIMUM_TIMELIMIT", 7200),
    "DISABLE_CONVERSION": env.bool("DISABLE_CONVERSION", True),
    "CHANGELLY_API_URL": env.str("CHANGELLY_API_URL", "http://changelly-api"),
    "FIX_FIAT_PAYMENT_DESTINATION_CURRENCY": env.bool(
        "FIX_FIAT_PAYMENT_DESTINATION_CURRENCY",
        True,
    ),
}

AUTH = {
    "LOGIN_URL": env.str("LOGIN_URL", "/login/"),
    "SIGNUP_URL": env.str("SIGNUP_URL", "/signup/"),
    "WEBSITE_FIRST_PAGE": env.str("WEBSITE_FIRST_PAGE", "/"),
    "SUPPORT_GROUPS": env.list("SUPPORT_GROUPS", default=[]),
    "MERCHANT_LOGIN_REDIRECT_URL": env.str("MERCHANT_LOGIN_REDIRECT_URL", "/"),
    "SUPPORT_LOGIN_REDIRECT_URL": env.str("SUPPORT_LOGIN_REDIRECT_URL", "/"),
}

SHARED = {
    "SUMSUB_APP_TOKEN": env.str("SUMSUB_APP_TOKEN", ""),
    "SUMSUB_SECRET_KEY": env.str("SUMSUB_SECRET_KEY", ""),
    "SUMSUB_BASE_URL": env.str("SUMSUB_BASE_URL", "https://api.sumsub.com"),
    "SUMSUB_LEVEL_NAME": env.str("SUMSUB_LEVEL_NAME", "production_1"),
    "TELEGRAM_BOT_URL": env.str("TELEGRAM_BOT_URL", "INVALID_URL"),
    "REDIS_URL": env.str("REDIS_URL", "redis://redis:6379/0"),
    "TWILIO_ACCOUNT_SID": env.str("TWILIO_ACCOUNT_SID", "twilio"),
    "TWILIO_AUTH_TOKEN": env.str("TWILIO_AUTH_TOKEN", "twilio"),
    "TWILIO_PHONE_NUMBER": env.str("TWILIO_PHONE_NUMBER", "twilio"),
    "PROSTOR_API_URL": env.str("PROSTOR_API_URL", "https://api.prostor-sms.ru/"),
    "PROSTOR_API_USERNAME": env.str("PROSTOR_API_USERNAME", "prostor"),
    "PROSTOR_API_PASSWORD": env.str("PROSTOR_API_PASSWORD", "prostor"),
    "TRON_API_URL": env.str("TRON_API_URL", "http:trx-api"),
}

TURNSTILE_SITEKEY = env.str("TURNSTILE_SITEKEY", "")
TURNSTILE_SECRET = env.str("TURNSTILE_SECRET", "")

SEND_OTP_RATELIMIT_PER_MINUTE = env.str("SEND_OTP_RATELIMIT_PER_MINUTE", "1/2m")
SEND_OTP_RATELIMIT_PER_DAY = env.str("SEND_OTP_RATELIMIT_PER_DAY", "5/d")
VERIFY_OTP_RATELIMIT_PER_MINUTE = env.str("VERIFY_OTP_RATELIMIT_PER_MINUTE", "10/1m")
