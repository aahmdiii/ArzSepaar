from backend.libs import (
    cipher,
)
from backend.libs.blockchains.ethereum import (
    EthereumAdapter,
)
from backend.libs.log import (
    log,
)
from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    Response,
)

from backend.srvs.ethereum_api.api.models import (
    BalanceValidator,
    BlockValidator,
    FeeValidator,
    TransactionQueryValidator,
    TransactionValidator,
)
from backend.srvs.ethereum_api.settings import (
    API_KEY,
    CHAIN_ID,
    ENCRYPTION_SECRET,
    FEE_WALLET,
    NETWORK,
    REST_URL,
    RPC_URL_1,
    RPC_URL_2,
)

eth_1 = EthereumAdapter(
    rpc_url=RPC_URL_1,
    rest_url=REST_URL,
    api_key=API_KEY,
    chain_id=CHAIN_ID,
    network=NETWORK,
    fee_wallet=FEE_WALLET,
)

eth_2 = EthereumAdapter(
    rpc_url=RPC_URL_2,
    rest_url=REST_URL,
    api_key=API_KEY,
    chain_id=CHAIN_ID,
    network=NETWORK,
    fee_wallet=FEE_WALLET,
)


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = await eth_1.gen_wallet()
    wallet.private_key = cipher.encrypt(
        private_key_pem=ENCRYPTION_SECRET,
        text=wallet.private_key,
    )

    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    try:
        height = await eth_1.get_height()
    except Exception as e:
        log.warning(f"fallback to the backup RPC ({e})")
        height = await eth_2.get_height()

    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    try:
        block = await eth_1.get_block(height=validated.height)
    except Exception as e:
        log.warning(f"fallback to the backup RPC ({e})")
        block = await eth_2.get_block(height=validated.height)
    return JSONResponse(block.__dict__)


async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)
    decrypted_wallet_private_key = cipher.decrypt(
        private_key_pem=ENCRYPTION_SECRET,
        encrypted_text=validated.private_key,
    )
    try:
        _ = await eth_1.get_height()
        client = eth_1
    except Exception as e:
        log.warning(f"fallback to the backup RPC ({e})")
        _ = await eth_2.get_height()
        client = eth_2

    tx_hash = await client.send_tx(
        priv_key=decrypted_wallet_private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        currency=validated.currency,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    validated = FeeValidator(**dict(request.query_params))
    try:
        fee = await eth_1.get_fee(validated.token)
    except Exception as e:
        log.warning(f"fallback to the backup RPC ({e})")
        fee = await eth_2.get_fee(validated.token)
    return JSONResponse({"fee": fee})


async def get_balance(request: Request) -> Response:
    validated = BalanceValidator(**dict(request.query_params))
    try:
        balance = await eth_1.get_balance(validated.address, validated.currency)
    except Exception as e:
        log.warning(f"fallback to the backup RPC ({e})")
        balance = await eth_2.get_balance(validated.address, validated.currency)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = TransactionQueryValidator(**dict(request.query_params))
    if validated.address:
        try:
            txs = await eth_1.get_transactions(address=validated.address)
        except Exception as e:
            log.warning(f"fallback to the backup RPC ({e})")
            txs = await eth_2.get_transactions(address=validated.address)
    elif validated.tx_hash:
        try:
            txs = await eth_1.get_transaction(tx_hash=validated.tx_hash)
        except Exception as e:
            log.warning(f"fallback to the backup RPC ({e})")
            txs = await eth_2.get_transaction(tx_hash=validated.tx_hash)
    else:
        raise Exception("invalid query parameters")

    return JSONResponse(txs)


async def get_simple_block(request: Request) -> Response:
    _ = request
    del request

    try:
        block = await eth_1.get_simple_block()
    except Exception as e:
        log.warning(f"fallback to the backup RPC ({e})")
        block = await eth_2.get_simple_block()
    return JSONResponse(block)
