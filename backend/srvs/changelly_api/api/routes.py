from starlette.routing import (
    Route,
)

from backend.srvs.changelly_api.api.endpoints import (
    buy_offers,
    buy_order,
    countries,
    currencies,
    get_ping,
    orders,
    parse_webhook,
    providers,
    sell_offers,
    sell_order,
    validate_address,
)

routes = [
    Route(path="/ping/", endpoint=get_ping, methods=["GET"]),
    Route(path="/countries/", endpoint=countries, methods=["GET"]),
    Route(path="/currencies/", endpoint=currencies, methods=["GET"]),
    Route(path="/providers/", endpoint=providers, methods=["GET"]),
    Route(path="/offers/sell/", endpoint=sell_offers, methods=["GET"]),
    Route(path="/offers/buy/", endpoint=buy_offers, methods=["GET"]),
    Route(path="/validate-address/", endpoint=validate_address, methods=["POST"]),
    Route(path="/order/buy/", endpoint=buy_order, methods=["POST"]),
    Route(path="/order/sell/", endpoint=sell_order, methods=["POST"]),
    Route(path="/orders/", endpoint=orders, methods=["GET"]),
    Route(path="/parse-webhook/", endpoint=parse_webhook, methods=["POST"]),
]
