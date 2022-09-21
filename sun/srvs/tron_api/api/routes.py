from starlette.routing import Route

from sun.srvs.tron_api.api.endpoints import (
    create_transaction,
    read_wallet,
    read_block,
    read_height,
    read_ping,
)

routes = [
    Route(
        path="/ping/",
        endpoint=read_ping,
        methods=["GET"],
    ),
    Route(
        path="/block/",
        endpoint=read_block,
        methods=["GET"],
    ),
    Route(
        path="/height/",
        endpoint=read_height,
        methods=["GET"],
    ),
    Route(
        path="/transaction/",
        endpoint=create_transaction,
        methods=["POST"],
    ),
    Route(
        path="/wallet/",
        endpoint=read_wallet,
        methods=["GET"],
    ),
]
