import decimal

from binance.spot import (
    Spot,
)
from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    PlainTextResponse,
    Response,
)

from backend.srvs.binance_api.api.models import (
    DepositAddressValidator,
    OrderValidator,
    PriceValidator,
    WithdrawDetailsValidator,
    WithdrawValidator,
)
from backend.srvs.binance_api.settings import (
    API_KEY,
    AVAILABLE_CURRENCIES,
    BASE_URL,
    PROXY,
    SECRET_KEY,
)

client = Spot(
    base_url=BASE_URL,
    api_key=API_KEY,
    api_secret=SECRET_KEY,
)

if PROXY:
    client.proxies = {"https": PROXY}


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_balance(request: Request) -> Response:
    data = client.account()
    balances = []
    for b in data["balances"]:
        balance = float(b["free"])
        if balance > 0:
            balances.append(
                {
                    b["asset"]: balance,
                },
            )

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
        "symbol": f"{validated.origin_coin_code}" f"{validated.destination_coin_code}",
        "side": validated.side,
        "type": "MARKET",
    }

    if validated.is_quote:
        params["quoteOrderQty"] = validated.quantity
    else:
        params["quantity"] = validated.quantity

    data = client.new_order(**params)
    return JSONResponse(data)


async def post_withdraw(request: Request) -> Response:
    try:
        body = await request.json()
        validated = WithdrawValidator(**body)
        network = validated.network
        if validated.network == "BNB":
            network = "BSC"
        amount = decimal.Decimal(validated.amount)
        amount = amount.quantize(
            decimal.Decimal("0.000001"),
            rounding=decimal.ROUND_DOWN,
        )
        params = {
            "coin": validated.coin,
            "network": network,
            "amount": float(amount),
            "address": validated.address,
            "withdrawOrderId": validated.withdraw_order_id,
        }
        data = client.withdraw(**params)
        return JSONResponse(data)
    except Exception as e:
        return JSONResponse(
            {
                "detail": str(e),
            },
            status_code=400,
        )


async def get_withdraw(request: Request) -> Response:
    validated = WithdrawDetailsValidator(**dict(request.path_params))
    params = {
        "withdrawOrderId": validated.withdraw_order_id,
    }

    data = client.withdraw_history(**params)

    if not len(data):
        return JSONResponse(None, status_code=404)

    data = data[0]
    if data["network"] == "BSC":
        data["network"] = "BNB"
    return JSONResponse(data)


async def get_deposit_address(request: Request) -> Response:
    validated = DepositAddressValidator(**dict(request.query_params))
    if validated.network == "BNB":
        validated.network = "BSC"

    params = {
        "coin": validated.currency,
        "network": validated.network,
    }

    data = client.deposit_address(**params)
    return JSONResponse(data)


async def get_all_currencies(request: Request) -> Response:
    data = client.coin_info()
    return JSONResponse(data)


async def post_convert(request: Request) -> Response:
    try:
        body = await request.json()
        validated = OrderValidator(**body)
        params = {
            "type": "MARKET",
        }
        if validated.origin_coin_code == "USDT":
            params["symbol"] = f"{validated.destination_coin_code}USDT"
            params["side"] = "BUY"
            params["quoteOrderQty"] = validated.quantity
            order = client.new_order(**params)
            amount = float(order["executedQty"])
        elif validated.destination_coin_code != "USDT":
            params["symbol"] = f"{validated.origin_coin_code}USDT"
            params["side"] = "SELL"
            params["quantity"] = validated.quantity
            mid_order = client.new_order(**params)

            del params["quantity"]

            params["symbol"] = f"{validated.destination_coin_code}USDT"
            params["side"] = "BUY"

            quote_order_qty = decimal.Decimal(
                float(mid_order["cummulativeQuoteQty"])
                - float(mid_order["fills"][0]["commission"]),
            )
            quote_order_qty = quote_order_qty.quantize(
                decimal.Decimal("0.00000001"),
                rounding=decimal.ROUND_DOWN,
            )
            params["quoteOrderQty"] = quote_order_qty

            order = client.new_order(**params)
            amount = float(order["executedQty"])
        else:
            params["symbol"] = f"{validated.origin_coin_code}USDT"
            params["side"] = "SELL"
            params["quantity"] = validated.quantity
            order = client.new_order(**params)
            amount = float(order["cummulativeQuoteQty"])

        commission = float(order["fills"][0]["commission"])

        result = {
            "symbol": (
                f"{validated.origin_coin_code} {validated.destination_coin_code}"
            ),
            "amount": amount - commission,
        }
        return JSONResponse(result)
    except Exception as e:
        return JSONResponse(
            {
                "detail": str(e),
            },
            status_code=400,
        )
