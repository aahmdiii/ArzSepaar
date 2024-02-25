import logging

from django.contrib import (
    messages,
)
from django.http import (
    HttpResponseRedirect,
)

from backend.srvs.gateway.settings import (
    GATEWAY_TYPE,
)


class ExceptionLoggerMiddleware:
    def __init__(self, get_response) -> None:
        self.get_response = get_response
        self.logger = logging.getLogger()

    def __call__(self, request):
        response = self.get_response(request)
        return response

    def process_exception(self, request, exception):
        if GATEWAY_TYPE == "ADMIN":
            messages.warning(request, str(exception))
            return HttpResponseRedirect(request.get_full_path())
        self.logger.exception(str(exception))
        return None
