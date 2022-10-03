from starlette.requests import Request
from starlette.responses import PlainTextResponse, JSONResponse, Response

from sun.infrastructures.blockchains.bitcoin import BitcoinRepo
from sun.applications.bitcoin_api.api.models import (
    BlockValidator, TransactionValidator
)
from sun.applications.bitcoin_api.settings import API_KEY, NETWORK, WITNESS_TYPE

bitcoin = BitcoinRepo(
    api_key=API_KEY,
    witness_type=WITNESS_TYPE,
    network=NETWORK,
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_wallet(request: Request) -> Response:
    wallet = bitcoin.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = bitcoin.get_height()
    return JSONResponse({"height": height})


# TODO: test not found blocks
async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = bitcoin.get_block(validated.height)

    return JSONResponse(block.__dict__)


async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = bitcoin.send_tx(
        priv_key=validated.private_key,
        sender=validated.from_address,
        receiver=validated.to_address,
        amount=validated.value,
    )

    return JSONResponse({"tx_hash": tx_hash})
