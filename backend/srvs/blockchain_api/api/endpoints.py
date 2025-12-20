from backend.types import (
    BlockchainAdapterInterface,
)
from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    Response,
)

from backend.libs import (
    cipher,
)
from backend.libs.blockchains.bitcoin import (
    BitcoinAdapter,
)
from backend.libs.blockchains.bitcoin_cash import (
    BitcoinCashRepo,
)
from backend.libs.blockchains.ethereum import (
    EthereumAdapter,
)
from backend.libs.blockchains.toncoin import (
    TonCoinAdapter,
)
from backend.libs.blockchains.tron import (
    TronAdapter,
)
from backend.libs.blockchains.xrp import (
    XRPAdapter,
)
from backend.libs.blockchains.zcash import (
    ZcashAdapter,
)
from backend.srvs.blockchain_api.api.models import (
    AdjacentTransaction,
    BalanceValidator,
    BlockValidator,
    EnergyValidator,
    FeeValidator,
    JettonWalletValidator,
    TransactionQueryValidator,
    TransactionValidator,
)
from backend.srvs.blockchain_api.settings import (
    API_KEY,
    BLOCKCHAIN_NETWORK,
    CHAIN_ID,
    ENCRYPTION_SECRET,
    FEE,
    FEE_WALLET,
    NETWORK,
    REST_URL,
    RPC_URL,
    SYMBOL,
    TON_TOLERANCE,
    WITNESS_TYPE,
    NETWORK_TYPE,
)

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
        blockchain = TronAdapter(api_key=API_KEY, network_type=NETWORK_TYPE)
    case "XRP":
        blockchain = XRPAdapter()
    case "ZEC":
        blockchain = ZcashAdapter(
            api_key=API_KEY,
            network=BLOCKCHAIN_NETWORK,
        )
    case "TON":
        blockchain = TonCoinAdapter(
            api_url=REST_URL,
            api_key=API_KEY,
            tolerance=TON_TOLERANCE,
        )


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = await blockchain.gen_wallet()
    wallet.private_key = cipher.encrypt(
        private_key_pem=ENCRYPTION_SECRET,
        text=wallet.private_key,
    )

    return JSONResponse(wallet.__dict__)


async def get_height(request: Request) -> Response:
    height = await blockchain.get_height()
    return JSONResponse({"height": height})


async def get_block(request: Request) -> Response:
    validated = BlockValidator(**dict(request.query_params))
    block = await blockchain.get_block(height=validated.height)
    return JSONResponse(block.__dict__)


async def post_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)
    decrypted_wallet_private_key = cipher.decrypt(
        private_key_pem=ENCRYPTION_SECRET,
        encrypted_text=validated.private_key,
    )

    tx_hash = await blockchain.send_tx(
        priv_key=decrypted_wallet_private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
        currency=validated.currency,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_fee(request: Request) -> Response:
    validated = FeeValidator(**dict(request.query_params))
    fee = await blockchain.get_fee(validated.token)
    return JSONResponse({"fee": fee})


async def get_balance(request: Request) -> Response:
    validated = BalanceValidator(**dict(request.query_params))
    balance = await blockchain.get_balance(validated.address, validated.currency)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = TransactionQueryValidator(**dict(request.query_params))
    if validated.address:
        txs = await blockchain.get_transactions(address=validated.address)
    elif validated.tx_hash:
        txs = await blockchain.get_transaction(tx_hash=validated.tx_hash)
    else:
        raise Exception("invalid query parameters")

    return JSONResponse(txs)


async def get_simple_block(request: Request) -> Response:
    _ = request
    del request

    block = await blockchain.get_simple_block()
    return JSONResponse(block)


async def get_simple_blocks(request: Request) -> Response:
    _ = request
    del request

    blocks = await blockchain.get_simple_blocks()
    return JSONResponse(blocks)


async def post_delegate(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)
    decrypted_wallet_private_key = cipher.decrypt(
        private_key_pem=ENCRYPTION_SECRET,
        encrypted_text=validated.private_key,
    )

    tx_hash = await blockchain.delegate(
        priv_key=decrypted_wallet_private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def post_undelegate(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)
    decrypted_wallet_private_key = cipher.decrypt(
        private_key_pem=ENCRYPTION_SECRET,
        encrypted_text=validated.private_key,
    )

    tx_hash = await blockchain.undelegate(
        priv_key=decrypted_wallet_private_key,
        sender=validated.sender,
        receiver=validated.receiver,
        amount=validated.amount,
    )

    return JSONResponse({"tx_hash": tx_hash})


async def get_energy(request: Request) -> Response:
    validated = EnergyValidator(**dict(request.query_params))
    data = await blockchain.get_energy(validated.address)
    return JSONResponse(data)


async def get_jeeton_wallet(request: Request):
    validated = JettonWalletValidator(**dict(request.query_params))
    data = await blockchain.get_jeeton_wallet(validated.address)
    return JSONResponse(data)


async def get_adjacent_transaction(request: Request):
    validated = AdjacentTransaction(**dict(request.query_params))
    adjacent_tx = await blockchain.get_adjacent_tx(validated.tx_hash)
    return JSONResponse(adjacent_tx)
