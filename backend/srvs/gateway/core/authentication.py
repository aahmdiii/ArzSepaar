from rest_framework.authentication import (
    BaseAuthentication,
    SessionAuthentication,
    TokenAuthentication,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    ShopToken,
    User,
)
from backend.srvs.gateway.core.settings import (
    TEST_ENVIRONMENT_TOKEN_AUTHENTICATION,
)
from backend.srvs.gateway.settings import (
    DEBUG,
)


class CsrfExemptSessionAuthentication(SessionAuthentication):
    def enforce_csrf(self: Self, request):
        return


class ShopTokenAuthentication(TokenAuthentication):
    model = ShopToken


class TestEnvironmentAuthentication(BaseAuthentication):
    def authenticate(self: Self, request):
        if not DEBUG:
            return None

        authorization_header: str = request.META.get("HTTP_AUTHORIZATION")
        if (authorization_header is None) or (authorization_header == ""):
            return None

        authorization_header_parts = authorization_header.split(" ")
        if (
            len(authorization_header_parts) < 2
            or authorization_header_parts[0] != "Test"
        ):
            return None

        token = authorization_header_parts[1]

        if token != TEST_ENVIRONMENT_TOKEN_AUTHENTICATION:
            return None

        return User(), "test-token"
