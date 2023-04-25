from starlette.routing import Route

from backend.srvs.blockchain_api.api.endpoints import (
    post_transaction,
    get_wallet,
    get_block,
    get_height,
    get_ping,
    get_fee,
    get_balance,
    get_transactions,
    get_transaction,
)

routes = [
    Route(path="/ping/", endpoint=get_ping, methods=["GET"]),
    Route(path="/wallet/", endpoint=get_wallet, methods=["GET"]),
    Route(path="/height/", endpoint=get_height, methods=["GET"]),
    Route(path="/block/", endpoint=get_block, methods=["GET"]),
    Route(path="/transaction/", endpoint=post_transaction, methods=["POST"]),
    Route(path="/fee/", endpoint=get_fee, methods=["GET"]),
    Route(path="/balance/", endpoint=get_balance, methods=["GET"]),
    Route(path="/transaction/", endpoint=get_transactions, methods=["GET"]),
    Route(path="/transaction/{tx_hash}/", endpoint=get_transaction, methods=["GET"]),
]
