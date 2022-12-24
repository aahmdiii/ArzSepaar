from starlette.routing import Route

from sun.applications.bitcoin_cash_api.api.endpoints import (
    get_wallet,
    post_transaction,
    get_block,
    get_ping,
    get_height,
    get_fee,
    get_transactions,
)

routes = [
    Route(path='/ping/', endpoint=get_ping, methods=['GET']),
    Route(path='/wallet/', endpoint=get_wallet, methods=['GET']),
    Route(path="/height/", endpoint=get_height, methods=["GET"]),
    Route(path='/block/', endpoint=get_block, methods=['GET']),
    Route(path='/transaction/', endpoint=post_transaction, methods=['POST']),
    Route(path='/fee/', endpoint=get_fee, methods=['GET']),
    Route(path='/transaction/', endpoint=get_transactions, methods=['GET']),
]
