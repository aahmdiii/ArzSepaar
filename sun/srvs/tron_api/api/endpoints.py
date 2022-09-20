import tronpy.exceptions  # type: ignore
from pydantic import ValidationError
from starlette.exceptions import HTTPException
from starlette.requests import Request
from starlette.responses import (
    JSONResponse,
    PlainTextResponse,
    Response,
)

from sun.libs.tron import Tron
from sun.srvs.tron_api.api.models import (
    AccountBalanceReadModel,
    BlockReadModel,
    TransactionSendModel,
)
from sun.srvs.tron_api.api.settings import TRON_API_KEY, NETWORK
from sun.srvs.tron_api.api.utils import (
    BlockManipulator,
    TransactionManipulator,
)

tron = Tron(api_key=TRON_API_KEY, network=NETWORK)
trm = TransactionManipulator(tron)


def get_block(inp_model: BlockReadModel) -> dict:
    # block number has more priority
    if inp_model.block_number is not None:
        try:
            selected_block = tron.get_block(inp_model.block_number)
        except tronpy.exceptions.BlockNotFound as e:
            raise HTTPException(404, detail="Block Not Found") from e
        return selected_block
    elif inp_model.block_id is not None:
        try:
            selected_block = tron.get_block(inp_model.block_id)
        except tronpy.exceptions.BlockNotFound as e:
            raise HTTPException(404, detail="Block Not Found") from e
        return selected_block
    else:
        raise HTTPException(
            status_code=400,
            detail="Either block_number or block_id should be set.",
        )


def read_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def read_block(request: Request) -> Response:
    try:
        inp_model = BlockReadModel(**dict(request.query_params))
    except ValidationError as e:
        raise HTTPException(400, e.json())

    selected_block = get_block(inp_model)
    return JSONResponse(selected_block)


async def read_latest_block(request: Request) -> Response:
    selected_block = tron.get_latest_block()
    return JSONResponse(selected_block)


async def read_latest_block_number(request: Request) -> Response:
    block_number = tron.get_latest_block_id()
    block_props = {"number": block_number}
    return JSONResponse(block_props)


async def read_transactions(request: Request) -> Response:
    try:
        inp_model = BlockReadModel(**dict(request.query_params))
    except ValidationError as e:
        raise HTTPException(400, e.json())

    selected_block = get_block(inp_model)
    selected_transactions = selected_block["transactions"]
    transactions_parsed = trm.parse_transactions(selected_transactions)
    result = BlockManipulator.append_block_datetime(
        selected_block, transactions_parsed
    )
    return JSONResponse(result)


async def create_transaction(request: Request) -> Response:
    body = await request.json()
    try:
        inp_model = TransactionSendModel(**body)
    except ValidationError as e:
        raise HTTPException(400, e.json())

    try:
        tx_id = tron.send_transaction(
            private_key=inp_model.private_key,
            from_address=inp_model.from_address,
            to_address=inp_model.to_address,
            value=inp_model.value,
            contract=inp_model.contract,
        )
    except tronpy.exceptions.BadAddress as e:
        raise HTTPException(
            404, detail="Public key not related to any active accounts!"
        ) from e

    result = {"tx_id": tx_id}

    return JSONResponse(result)


async def read_transactions_latest(request: Request) -> Response:
    selected_block = tron.get_latest_block()

    selected_transactions = selected_block["transactions"]
    transactions_parsed = trm.parse_transactions(selected_transactions)
    result = BlockManipulator.append_block_datetime(
        selected_block, transactions_parsed
    )

    return JSONResponse(result)


async def read_wallet_balance(request: Request) -> Response:
    try:
        inp_model = AccountBalanceReadModel(**dict(request.query_params))
    except ValidationError as e:
        raise HTTPException(400, e.json())

    try:
        account_balance = tron.get_balance(inp_model.public_key)
    except tronpy.exceptions.BadAddress as e:
        raise HTTPException(
            404, detail="Public key not related to any active accounts!"
        ) from e

    result = {
        "public_key": inp_model.public_key,
        "account_balance": float(account_balance),
    }

    return JSONResponse(result)


async def create_wallet(request: Request) -> Response:
    wallet_details = tron.create_new_wallet()
    wallet_details["address"] = wallet_details["public_key"]
    return JSONResponse(wallet_details)
