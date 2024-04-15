from starlette.routing import (
    Route,
)

from backend.srvs.crystal_api.api.endpoints import (
    add_transaction,
    get_ping,
    get_tokens,
    get_transaction,
)

routes = [
    Route(path="/ping/", endpoint=get_ping, methods=["GET"]),
    Route(path="/tokens/", endpoint=get_tokens, methods=["GET"]),
    Route(path="/get-tx/", endpoint=get_transaction, methods=["GET"]),
    Route(path="/add-tx/", endpoint=add_transaction, methods=["POST"]),
]
