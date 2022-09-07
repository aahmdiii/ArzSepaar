from pydantic import ValidationError
from starlette.exceptions import HTTPException
from starlette.requests import Request
from starlette.responses import PlainTextResponse, JSONResponse

from sun.libs.bitcoin.bitcoin import Bitcoin
from sun.srvs.bitcoin_api.api.models import (
    BlockReadModel, AccountBalanceReadModel, TransactionSendModel
)
from sun.srvs.bitcoin_api.api.settings import api_key, network, witness_type
from sun.srvs.bitcoin_api.api.utils import TransactionManipulator

bitcoin = Bitcoin(api_key=api_key, witness_type=witness_type, network=network)
trm = TransactionManipulator(bitcoin)


def ping(request: Request):
    return PlainTextResponse("Pong")


def get_latest_block(request: Request):
    block = bitcoin.get_latest_block()
    return JSONResponse(block)


def get_latest_block_transactions(request: Request):
    block = bitcoin.get_latest_block()

    transactions = block["txs"]
    transactions_parsed = trm.parse_transactions(transactions)

    return JSONResponse(transactions_parsed)


def get_block(request: Request):
    try:
        inp_model = BlockReadModel(**dict(request.query_params))
    except ValidationError as e:
        raise HTTPException(400, e.json())

    block = bitcoin.get_block(inp_model.block_id)
    if "error" in block:
        raise HTTPException(404, detail="Block Not Found")
    return JSONResponse(block)


def get_block_transactions(request: Request):
    try:
        inp_model = BlockReadModel(**dict(request.query_params))
    except ValidationError as e:
        raise HTTPException(400, e.json())

    block = bitcoin.get_block(inp_model.block_id)
    if "error" in block:
        raise HTTPException(404, detail="Block Not Found")

    transactions = block["txs"]
    transactions_parsed = trm.parse_transactions(transactions)
    return JSONResponse(transactions_parsed)


def get_account_balance(request: Request):
    try:
        inp_model = AccountBalanceReadModel(**dict(request.query_params))
    except ValidationError as e:
        raise HTTPException(400, e.json())
    try:
        account_balance = bitcoin.get_balance(inp_model.address)
    except Exception as e:
        raise HTTPException(
            404,
            detail="Address not related to any active accounts!"
        ) from e
    result = {
        "address": inp_model.address,
        "account_balance": float(account_balance)
    }

    return JSONResponse(result)


def get_new_wallet(request: Request):
    wallet_details = bitcoin.create_wallet()
    result = {
        "private_key": wallet_details["private_key"],
        "address": wallet_details["address"]
    }
    return JSONResponse(result)


async def send_transaction(request: Request):
    body = await request.json()
    try:
        inp_model = TransactionSendModel(**body)
    except ValidationError as e:
        raise HTTPException(400, e.json())

    try:
        tx_id = bitcoin.send_transaction(
            private_key=inp_model.private_key,
            from_address=inp_model.from_address,
            to_address=inp_model.to_address,
            value=inp_model.value
        )
    except Exception as e:
        raise HTTPException(
            500,
            detail=str(e)
        ) from e

    result = {
        "tx_id": tx_id
    }

    return JSONResponse(result)
