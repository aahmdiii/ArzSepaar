import base64

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import padding
from starlette.requests import Request
from starlette.responses import (
    JSONResponse,
    Response,
)

from backend.libs.blockchains.bitcoin import BitcoinAdapter
from backend.libs.blockchains.bitcoin_cash import BitcoinCashRepo
from backend.libs.blockchains.ethereum import EthereumAdapter
from backend.libs.blockchains.tron import TronAdapter
from backend.libs.blockchains.xrp import XRPAdapter
from backend.libs.blockchains.zcash import ZcashAdapter
from backend.srvs.blockchain_api.api.models import (
    AddressValidator,
    BalanceValidator,
    BlockValidator,
    FeeValidator,
    TransactionValidator,
)
from backend.srvs.blockchain_api.settings import (
    API_KEY,
    BLOCKCHAIN_NETWORK,
    CHAIN_ID,
    FEE,
    FEE_WALLET,
    NETWORK,
    REST_URL,
    RPC_URL,
    SYMBOL,
    WITNESS_TYPE,
    ENCRYPTION_SECRET,
)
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

private_key_binary = base64.b64decode(ENCRYPTION_SECRET)
private_key = serialization.load_pem_private_key(private_key_binary, password=None)
public_key = private_key.public_key()


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def get_wallet(request: Request) -> Response:
    wallet = await blockchain.gen_wallet()

    # encrypt private key
    encrypted_wallet_private_key = public_key.encrypt(
        wallet.private_key.encode(),
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )
    wallet.private_key = f"ENCRYPTED {base64.b64encode(encrypted_wallet_private_key).decode()}"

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

    private_key_parts = validated.private_key.split(" ")
    if len(private_key_parts) != 2:
        raise Exception("Invalid encrypted private key entered")
    raw_private_key = private_key_parts[1]
    encrypted_wallet_private_key = base64.b64decode(raw_private_key)
    try:
        decrypted_wallet_private_key = private_key.decrypt(
            encrypted_wallet_private_key,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None,
            ),
        )
    except Exception as ex:
        raise Exception("Invalid encrypted private key entered")
    decrypted_wallet_private_key = decrypted_wallet_private_key.decode()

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
    balance = await blockchain.get_balance(validated.address)
    return JSONResponse({"balance": balance})


async def get_transactions(request: Request) -> Response:
    validated = AddressValidator(**dict(request.query_params))
    txs = await blockchain.get_transactions(validated.address)

    return JSONResponse(txs)


async def get_transaction(request: Request) -> Response:
    tx_hash = request.path_params["tx_hash"]
    tx = await blockchain.get_transaction(tx_hash=tx_hash)

    return JSONResponse(tx)


async def get_simple_block(request: Request) -> Response:
    _ = request
    del request

    block = await blockchain.get_simple_block()
    return JSONResponse(block)
