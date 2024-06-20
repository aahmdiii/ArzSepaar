from starlette.routing import (
    Route,
)

from backend.srvs.blockchain_api.api.endpoints import (
    get_adjacent_transaction,
    get_balance,
    get_block,
    get_energy,
    get_fee,
    get_height,
    get_jeeton_wallet,
    get_ping,
    get_simple_block,
    get_simple_blocks,
    get_transactions,
    get_wallet,
    post_delegate,
    post_transaction,
    post_undelegate,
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
    Route(path="/simple-block/", endpoint=get_simple_block, methods=["GET"]),
    Route(path="/simple-blocks/", endpoint=get_simple_blocks, methods=["GET"]),
    Route(path="/delegate/", endpoint=post_delegate, methods=["POST"]),
    Route(path="/undelegate/", endpoint=post_undelegate, methods=["POST"]),
    Route(path="/energy/", endpoint=get_energy, methods=["GET"]),
    Route(path="/jetton/", endpoint=get_jeeton_wallet, methods=["GET"]),
    Route(
        path="/adjacent-transaction/",
        endpoint=get_adjacent_transaction,
        methods=["GET"],
    ),
]
