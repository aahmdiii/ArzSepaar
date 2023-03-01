from starlette.routing import Route, Mount

from backend.srvs.binance_api.api.endpoints import (
    get_ping,
    get_balance,
    get_price,
    post_order,
    post_withdraw,
    get_withdraw,
    get_deposit_address,
    get_all_currencies,
)

routes = [
    Route(path='/ping/', endpoint=get_ping, methods=['GET']),
    Route(path='/balance/', endpoint=get_balance, methods=['GET']),
    Route(path='/price/', endpoint=get_price, methods=['GET']),
    Route(path='/order/', endpoint=post_order, methods=['POST']),
    Mount(
        path='/withdraw',
        routes=[
            Route(path='/{tracking_code}/', endpoint=get_withdraw, methods=['GET']),
            Route(path='/', endpoint=post_withdraw, methods=['POST']),
        ]
    ),
    Route(
        path='/deposit-address/',
        endpoint=get_deposit_address,
        methods=['GET']
    ),
    Route(path='/get_all_currencies/', endpoint=get_all_currencies, methods=['GET']),
]
