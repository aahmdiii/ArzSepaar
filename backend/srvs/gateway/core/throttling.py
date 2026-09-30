from rest_framework import (
    throttling,
)

from backend.srvs.gateway.core.utils import (
    CLIENT_IP_MODE_ENFORCE,
    client_ip_mode,
    soft_client_ip,
)


class ScopedRateThrottle(throttling.ScopedRateThrottle):
    """
    DRF scoped throttle keyed by the real client address for anonymous requests.

    DRF's own get_ident() uses the whole X-Forwarded-For string when NUM_PROXIES
    is unset, so a client gets a fresh bucket by changing that header. With
    CLIENT_IP_MODE=enforce the key is soft_client_ip(); when that has no answer
    (unexpected topology) DRF's key stays, so the checkout never shares one bucket.
    """

    def get_ident(self, request):
        if client_ip_mode() == CLIENT_IP_MODE_ENFORCE:
            address = soft_client_ip(request)
            if address:
                return address
        return super().get_ident(request)
