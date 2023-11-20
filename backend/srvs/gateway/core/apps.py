from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "backend.srvs.gateway.core"

    def ready(self) -> None:
        import backend.srvs.gateway.core.signals  # noqa F401
