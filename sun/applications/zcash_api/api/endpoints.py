from starlette.requests import Request
from starlette.responses import PlainTextResponse, JSONResponse, Response

from sun.infrastructures.blockchains.zcash import ZcashAdapter
from sun.applications.zcash_api.api.models import (
    BlockValidator,
    TransactionValidator,
    AddressValidator
)
from sun.applications.zcash_api.settings import (
    API_KEY,
    NETWORK,
)

zcash = ZcashAdapter(
    api_key=API_KEY,
    network=NETWORK,
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_wallet(request: Request) -> Response:
    wallet = zcash.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = zcash.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = zcash.get_block(validated.height)

    return JSONResponse(block.__dict__)


async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = zcash.send_tx(
        priv_key=validated.private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    fee = zcash.get_fee()
    return JSONResponse({"fee": fee})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = zcash.get_transactions(validated.address)

    return JSONResponse(txs)
