import tronpy.exceptions  # type: ignore
from starlette.requests import Request
from starlette.responses import (
    Response, JSONResponse,
)

from sun.infrastructures.blockchains.tron import TronRepo
from sun.applications.tron_api.api.models import (
    BlockValidator,
    TransactionValidator,
)
from sun.applications.tron_api.settings import TRON_API_KEY, NETWORK

tron = TronRepo(api_key=TRON_API_KEY, network=NETWORK)


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = tron.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = tron.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = tron.get_block(height=validated.height)
    return JSONResponse(block.__dict__)


# TODO: not tested
async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = tron.send_tx(
        priv_key=validated.private_key,
        sender=validated.from_address,
        receiver=validated.to_address,
        amount=validated.value,
        token=validated.contract,
    )

    return JSONResponse({"tx_hash": tx_hash})
