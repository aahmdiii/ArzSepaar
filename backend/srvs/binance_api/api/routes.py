from starlette.routing import (
    Mount,
    Route,
)

from backend.srvs.binance_api.api.endpoints import (
    get_all_currencies,
    get_balance,
    get_deposit_address,
    get_ping,
    get_price,
    get_withdraw,
    post_convert,
    post_order,
    post_withdraw,
)

routes = [
    Route(path="/ping/", endpoint=get_ping, methods=["GET"]),
    Route(path="/balance/", endpoint=get_balance, methods=["GET"]),
    Route(path="/price/", endpoint=get_price, methods=["GET"]),
    Route(path="/order/", endpoint=post_order, methods=["POST"]),
    Route(path="/convert/", endpoint=post_convert, methods=["POST"]),
    Mount(
        path="/withdraw",
        routes=[
            Route(
                path="/{withdraw_order_id}/",
                endpoint=get_withdraw,
                methods=["GET"],
            ),
            Route(path="/", endpoint=post_withdraw, methods=["POST"]),
        ],
    ),
    Route(
        path="/deposit-address/",
        endpoint=get_deposit_address,
        methods=["GET"],
    ),
    Route(
        path="/get_all_currencies/",
        endpoint=get_all_currencies,
        methods=["GET"],
    ),
]
