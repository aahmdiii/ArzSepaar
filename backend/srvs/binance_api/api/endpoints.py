from binance.spot import Spot
from starlette.requests import Request
from starlette.responses import PlainTextResponse, JSONResponse, Response

from backend.srvs.binance_api.api.models import (
    PriceValidator,
    OrderValidator,
    WithdrawValidator,
    WithdrawDetailsValidator,
    DepositAddressValidator,
)
from backend.srvs.binance_api.settings import (
    API_KEY,
    SECRET_KEY,
    TEST_SECRET_KEY,
    TEST_API_KEY,
    AVAILABLE_CURRENCIES,
)

if TEST_API_KEY or TEST_SECRET_KEY:
    client = Spot(
        base_url="https://testnet.binance.vision",
        key=TEST_API_KEY,
        secret=TEST_SECRET_KEY,
    )
else:
    client = Spot(key=API_KEY, secret=SECRET_KEY)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_balance(request: Request) -> Response:
    data = client.account()
    balances = list()
    for b in data["balances"]:
        balance = float(b["free"])
        if balance > 0:
            balances.append(balance)

    return JSONResponse(balances)


async def get_price(request: Request) -> Response:
    validated = PriceValidator(**dict(request.query_params))

    data = None
    if not validated.symbol:
        data = client.ticker_price(symbols=AVAILABLE_CURRENCIES)
    else:
        data = client.ticker_price(symbol=validated.symbol)

    return JSONResponse(data)


async def post_order(request: Request) -> Response:
    body = await request.json()
    validated = OrderValidator(**body)
    params = {
        "symbol": f"{validated.symbol}USDT",
        "side": validated.side,
        "type": "MARKET",
        "quantity": validated.quantity,
    }

    data = client.new_order(**params)
    return JSONResponse(data)


async def post_withdraw(request: Request) -> Response:
    body = await request.json()
    validated = WithdrawValidator(**body)
    params = {
        "coin": validated.currency,
        "network": validated.network,
        "amount": validated.amount,
        "address": validated.address,
        "withdrawOrderId": validated.tracking_code,
    }
    data = client.withdraw(**params)
    return JSONResponse(data)


async def get_withdraw(request: Request) -> Response:
    validated = WithdrawDetailsValidator(**dict(request.path_params))
    params = {
        "withdrawOrderId": validated.tracking_code,
    }

    data = client.withdraw_history(**params)

    if not len(data):
        return JSONResponse(None, status_code=404)

    data = data[0]
    return JSONResponse(data)


async def get_deposit_address(request: Request) -> Response:
    validated = DepositAddressValidator(**dict(request.query_params))

    params = {
        "coin": validated.currency,
        "network": validated.network,
    }

    data = client.deposit_address(**params)
    return JSONResponse(data)


async def get_all_currencies(request: Request) -> Response:
    data = client.coin_info()
    return JSONResponse(data)
