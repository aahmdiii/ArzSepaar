from django.apps import AppConfig


class AuthConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "backend.srvs.gateway.gateway.account"

    def ready(self) -> None:
        import backend.srvs.gateway.gateway.account.signals  # noqa F401
