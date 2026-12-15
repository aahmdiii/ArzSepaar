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
        # Django 4.2 copies template contexts with copy(super()). On Python 3.14
        # that returns a super() proxy, so admin changelists crash with
        # "'super' object has no attribute 'dicts'".
        import sys

        if sys.version_info >= (3, 14):
            from copy import copy

            from django.template.context import BaseContext

            def __copy__(context: BaseContext) -> BaseContext:
                duplicate = BaseContext()
                duplicate.__class__ = context.__class__
                state = copy(context.__dict__)
                state["dicts"] = list(context.__dict__["dicts"])
                duplicate.__dict__ = state
                return duplicate

            BaseContext.__copy__ = __copy__  # type: ignore[method-assign]

        import backend.srvs.gateway.core.signals  # noqa F401
