from starlette.routing import (
    Route,
)

from backend.srvs.htx_api.api.endpoints import (
    get_account,
    get_deposit,
    get_address,
    get_withdrawal,
    create_withdrawal,
    convert,
    get_ping,
    get_order,
)

routes = [
    Route(path="/ping/", endpoint=get_ping, methods=["GET"]),
    Route(path="/account/", endpoint=get_account, methods=["GET"]),
    Route(path="/address/", endpoint=get_address, methods=["GET"]),
    Route(path="/deposit/", endpoint=get_deposit, methods=["GET"]),
    Route(path="/order/{client_order_id}/", endpoint=get_order, methods=["GET"]),
    Route(path="/withdrawal/{client_order_id}/", endpoint=get_withdrawal, methods=["GET"]),
    Route(path="/withdrawal/", endpoint=create_withdrawal, methods=["POST"]),
    Route(path="/convert/", endpoint=convert, methods=["POST"]),
]
