from starlette.routing import (
    Route,
)

from backend.srvs.callback_api.api.endpoints import (
    get_ping,
    update_kyc_view,
)

routes = [
    Route(path="/ping/", endpoint=get_ping, methods=["GET"]),
    Route(path="/kyc/", endpoint=update_kyc_view, methods=["POST"]),
]
