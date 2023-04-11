from starlette.requests import Request
from starlette.responses import (
    Response,
    JSONResponse,
)

from backend.srvs.ethereum_api.api.models import (
    BlockValidator,
    TransactionValidator,
    FeeValidator,
    BalanceValidator,
    AddressValidator,
)
from backend.srvs.ethereum_api.settings import (
    RPC_URL,
    CHAIN_ID,
    REST_URL,
    API_KEY,
    NETWORK,
    FEE_WALLET,
)
from backend.libs.blockchains.ethereum import EthereumAdapter

ethereum = EthereumAdapter(
    rpc_url=RPC_URL,
    rest_url=REST_URL,
    api_key=API_KEY,
    chain_id=CHAIN_ID,
    network=NETWORK,
    fee_wallet=FEE_WALLET,
)


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = ethereum.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = ethereum.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = ethereum.get_block(height=validated.height)
    return JSONResponse(block.__dict__)


# TODO: not tested
async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = ethereum.send_tx(
        priv_key=validated.private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        currency=validated.currency,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    validated = FeeValidator(**dict(request.query_params))
    fee = ethereum.get_fee(validated.token)
    return JSONResponse({"fee": fee})


async def get_balance(request: Request) -> Response:
    validated = BalanceValidator(**dict(request.query_params))
    balance = ethereum.get_balance(validated.address)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = ethereum.get_transactions(validated.address)

    return JSONResponse(txs)
