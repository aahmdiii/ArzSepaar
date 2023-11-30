from django.apps import (
    AppConfig,
)
from typing_extensions import (
    Self,
)


class ApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "backend.srvs.gateway.core"

    def ready(self: Self) -> None:
        import backend.srvs.gateway.core.signals  # noqa F401
