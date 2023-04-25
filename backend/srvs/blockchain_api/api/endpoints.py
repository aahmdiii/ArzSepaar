from starlette.requests import Request
from starlette.responses import (
    Response,
    JSONResponse,
)

from backend.libs.blockchains.bitcoin import BitcoinAdapter
from backend.libs.blockchains.bitcoin_cash import BitcoinCashRepo
from backend.libs.blockchains.tron import TronAdapter
from backend.libs.blockchains.xrp import XRPAdapter
from backend.libs.blockchains.zcash import ZcashAdapter
from backend.srvs.blockchain_api.api.models import (
    BlockValidator,
    TransactionValidator,
    FeeValidator,
    BalanceValidator,
    AddressValidator,
)
from backend.srvs.blockchain_api.settings import (
    RPC_URL,
    CHAIN_ID,
    REST_URL,
    API_KEY,
    NETWORK,
    FEE_WALLET,
    FEE,
    SYMBOL,
    WITNESS_TYPE,
    BLOCKCHAIN_NETWORK,
)
from backend.libs.blockchains.ethereum import EthereumAdapter
from backend.types import BlockchainAdapterInterface

blockchain: BlockchainAdapterInterface

match NETWORK:
    case "ETH" | "BNB":
        blockchain = EthereumAdapter(
            rpc_url=RPC_URL,
            rest_url=REST_URL,
            api_key=API_KEY,
            chain_id=CHAIN_ID,
            network=NETWORK,
            fee_wallet=FEE_WALLET,
        )
    case "BTC" | "DOGE" | "DASH" | "LTC":
        blockchain = BitcoinAdapter(
            api_key=API_KEY,
            witness_type=WITNESS_TYPE,
            network=BLOCKCHAIN_NETWORK,
            base_url=REST_URL,
            rpc_base_url=RPC_URL,
            symbol=SYMBOL,
            fee=FEE,
        )
    case "BCH":
        blockchain = BitcoinCashRepo(
            api_key=API_KEY,
            witness_type=WITNESS_TYPE,
            network=BLOCKCHAIN_NETWORK,
        )
    case "TRX":
        blockchain = TronAdapter(api_key=API_KEY)
    case "XRP":
        blockchain = XRPAdapter()
    case "ZEC":
        blockchain = ZcashAdapter(
            api_key=API_KEY,
            network=BLOCKCHAIN_NETWORK,
        )


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = blockchain.gen_wallet()
    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = blockchain.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = blockchain.get_block(height=validated.height)
    return JSONResponse(block.__dict__)


# TODO: not tested
async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    tx_hash = blockchain.send_tx(
        priv_key=validated.private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        currency=validated.currency,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    validated = FeeValidator(**dict(request.query_params))
    fee = blockchain.get_fee(validated.token)
    return JSONResponse({"fee": fee})


async def get_balance(request: Request) -> Response:
    validated = BalanceValidator(**dict(request.query_params))
    balance = blockchain.get_balance(validated.address)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = blockchain.get_transactions(validated.address)

    return JSONResponse(txs)


async def get_transaction(request: Request) -> Response:
    tx_hash = request.path_params["tx_hash"]
    tx = blockchain.get_transaction(tx_hash=tx_hash)

    return JSONResponse(tx)
