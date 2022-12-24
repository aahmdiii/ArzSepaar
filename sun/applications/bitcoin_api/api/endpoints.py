from starlette.requests import Request
from starlette.responses import PlainTextResponse, JSONResponse, Response

from sun.applications.bitcoin_api.api.models import (
    BlockValidator,
    TransactionValidator,
    AddressValidator
)
from sun.applications.bitcoin_api.settings import (
    API_KEY,
    NETWORK,
    WITNESS_TYPE,
    FEE,
    SYMBOL,
    REST_URL,
    RPC_URL,
    TATUM_URL,
    TATUM_API_KEY
)
from sun.infrastructures.blockchains.bitcoin import BitcoinAdapter

bitcoin = BitcoinAdapter(
    api_key=API_KEY,
    witness_type=WITNESS_TYPE,
    network=NETWORK,
    base_url=REST_URL,
    rpc_base_url=RPC_URL,
    symbol=SYMBOL,
    fee=FEE,
    tatum_base_url=TATUM_URL,
    tatum_api_key=TATUM_API_KEY
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_wallet(request: Request) -> Response:
    wallet = bitcoin.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = bitcoin.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = bitcoin.get_block(validated.height)

    return JSONResponse(block.__dict__)


async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = bitcoin.send_tx(
        priv_key=validated.private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    fee = bitcoin.get_fee()
    return JSONResponse({"fee": fee})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = bitcoin.get_transactions(validated.address)

    return JSONResponse(txs)
