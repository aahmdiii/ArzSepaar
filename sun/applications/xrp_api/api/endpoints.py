from starlette.requests import Request
from starlette.responses import PlainTextResponse, JSONResponse, Response

from sun.infrastructures.blockchains.xrp import XRPAdapter
from sun.applications.xrp_api.api.models import (
    BlockValidator,
    TransactionValidator,
    AddressValidator,
)
from sun.applications.xrp_api.settings import TESTNET

xrp = XRPAdapter(
    testnet=TESTNET
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_wallet(request: Request) -> Response:
    wallet = await xrp.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = await xrp.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = await xrp.get_block(validated.height)

    return JSONResponse(block.__dict__)


async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = await xrp.send_tx(
        priv_key=validated.private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        memo=validated.memo,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    fee = await xrp.get_fee()
    return JSONResponse({"fee": fee})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = await xrp.get_transactions(validated.address)

    return JSONResponse(txs)
