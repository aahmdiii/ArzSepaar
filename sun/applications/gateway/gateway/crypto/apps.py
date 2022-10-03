from django.apps import AppConfig


class CryptoConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "sun.applications.gateway.gateway.crypto"

    def ready(self) -> None:
        import sun.applications.gateway.gateway.crypto.signals  # noqa F401
