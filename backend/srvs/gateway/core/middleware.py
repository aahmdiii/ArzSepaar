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
            # Redirecting to the URL that just failed loops forever (blank page).
            referer = request.META.get("HTTP_REFERER", "")
            current = request.build_absolute_uri()
            referer_path = referer.split("?")[0].rstrip("/")
            current_path = current.split("?")[0].rstrip("/")
            if referer and referer_path != current_path:
                return HttpResponseRedirect(referer)
            return HttpResponseRedirect("/")
        self.logger.exception(str(exception))
        return None
