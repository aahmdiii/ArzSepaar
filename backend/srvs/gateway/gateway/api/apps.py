from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "backend.srvs.gateway.gateway.api"

    def ready(self) -> None:
        import backend.srvs.gateway.gateway.api.signals  # noqa F401
