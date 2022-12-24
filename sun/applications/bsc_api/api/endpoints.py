import web3.exceptions  # type: ignore
from starlette.requests import Request
from starlette.responses import (
    Response, JSONResponse,
)

from sun.applications.bsc_api.api.models import (
    BlockValidator,
    TransactionValidator,
    FeeValidator,
    BalanceValidator,
    AddressValidator,
)
from sun.applications.bsc_api.settings import RPC_URL, REST_URL, API_KEY
from sun.infrastructures.blockchains.bsc import BSCAdapter

bsc = BSCAdapter(rpc_url=RPC_URL, rest_url=REST_URL, api_key=API_KEY)


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = bsc.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = bsc.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = bsc.get_block(height=validated.height)
    return JSONResponse(block.__dict__)


# TODO: not tested
async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = bsc.send_tx(
        priv_key=validated.private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        coin=validated.coin,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    validated = FeeValidator(**dict(request.query_params))
    fee = bsc.get_fee(validated.token)
    return JSONResponse({"fee": fee})


async def get_balance(request: Request) -> Response:
    validated = BalanceValidator(**dict(request.query_params))
    balance = bsc.get_balance(validated.address)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = bsc.get_transactions(validated.address)

    return JSONResponse(txs)
