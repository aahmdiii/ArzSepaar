import tronpy.exceptions  # type: ignore
from starlette.requests import Request
from starlette.responses import (
    Response, JSONResponse,
)

from sun.infrastructures.blockchains.tron import TronAdapter
from sun.applications.tron_api.api.models import (
    BlockValidator,
    TransactionValidator,
    FeeValidator,
    BalanceValidator,
    AddressValidator,
)
from sun.applications.tron_api.settings import TRON_API_KEY, NETWORK

tron = TronAdapter(api_key=TRON_API_KEY, network=NETWORK)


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
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        coin=validated.coin,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    validated = FeeValidator(**dict(request.query_params))
    fee = tron.get_fee(validated.token)
    return JSONResponse({"fee": fee})


async def get_balance(request: Request) -> Response:
    validated = BalanceValidator(**dict(request.query_params))
    balance = tron.get_balance(validated.address)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = tron.get_transactions(validated.address)

    return JSONResponse(txs)
