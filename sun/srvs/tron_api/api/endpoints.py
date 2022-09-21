import tronpy.exceptions  # type: ignore
from starlette.requests import Request
from starlette.responses import (
    Response,
)
from starlette_marshal import JSONResponse

from sun.libs.tron import Tron
from sun.srvs.tron_api.api.models import (
    BlockReadValidator,
    TransactionCreateValidator,
)
from sun.srvs.tron_api.settings import TRON_API_KEY, NETWORK

tron = Tron(api_key=TRON_API_KEY, network=NETWORK)


async def read_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def read_block(request: Request) -> Response:
    model = BlockReadValidator(**dict(request.query_params))
    block = tron.get_block(num=model.block_number)
    return JSONResponse(block.__dict__)


async def read_height(request: Request) -> Response:
    height = tron.get_height()
    return JSONResponse({"number": height})


# TODO: not tested
async def create_transaction(request: Request) -> Response:
    body = await request.json()
    model = TransactionCreateValidator(**body)

    tx_id = tron.send_tx(
        priv_key=model.private_key,
        from_=model.from_address,
        to=model.to_address,
        amount=model.value,
        token=model.contract,
    )

    return JSONResponse({"tx_id": tx_id})


async def read_wallet(request: Request) -> Response:
    wallet = tron.gen_wallet()
    return JSONResponse(wallet.__dict__)
