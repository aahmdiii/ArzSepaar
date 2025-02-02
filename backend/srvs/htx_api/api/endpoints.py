import decimal

from backend.libs.htx import (
    HTXAdapter,
)
from backend.libs.log import (
    log,
)
from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    PlainTextResponse,
    Response,
)

from backend.srvs.htx_api.api.models import (
    CreateWithdrawalValidator,
    GetAddressValidator,
    GetBalanceValidator,
    GetCurrencyBalanceValidator,
    GetCurrencyValidator,
    GetDepositValidator,
    GetOrderValidator,
    GetWithdrawalValidator,
    OrderValidator,
)
from backend.srvs.htx_api.settings import (
    API_KEY,
    API_SECRET,
    BASE_URL,
    HTX_ACCOUNT_ID,
    PROXY,
)
from backend.types import (
    HTXOrderType,
)

htx = HTXAdapter(
    api_url=BASE_URL,
    api_key=API_KEY,
    api_secret=API_SECRET,
    account_id=HTX_ACCOUNT_ID,
    proxy=PROXY,
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_account(request: Request) -> Response:
    data = htx.account()

    return JSONResponse(data)


async def get_balance(request: Request) -> Response:
    validated = GetBalanceValidator(**dict(request.path_params))

    data = htx.balance(validated.account_id)

    return JSONResponse(data)


async def get_currency_balance(request: Request) -> Response:
    validated = GetCurrencyBalanceValidator(**dict(request.path_params))

    data = htx.balance(validated.account_id)

    balances = []
    for balance in data["balances"]:
        if validated.currency == balance["currency"]:
            balances.append(balance)

    return JSONResponse({"balances": balances})


async def get_deposit(request: Request) -> Response:
    validated = GetDepositValidator(**dict(request.query_params))

    data = htx.get_deposit(
        currency=validated.currency,
        tx_hash=validated.tx_hash,
    )

    return JSONResponse(data)


async def get_address(request: Request) -> Response:
    validated = GetAddressValidator(**dict(request.query_params))

    data = htx.get_deposit_address(
        currency=validated.currency,
        network=validated.network,
    )

    return JSONResponse(data)


async def get_currency(request: Request) -> Response:
    validated = GetCurrencyValidator(**dict(request.query_params))

    data = htx.currency_info(
        currency=validated.currency,
        network_token=validated.network,
    )

    return JSONResponse(data)


async def get_withdrawal(request: Request) -> Response:
    validated = GetWithdrawalValidator(**dict(request.path_params))

    data = htx.get_withdrawal(client_order_id=validated.client_order_id)

    return JSONResponse(data)


async def create_withdrawal(request: Request) -> Response:
    body = await request.json()
    validated = CreateWithdrawalValidator(**body)

    data = htx.create_withdrawal(
        address=validated.address,
        currency=validated.currency,
        amount=validated.amount,
        network_token=validated.network_token,
        client_order_id=validated.client_order_id,
    )

    return JSONResponse(data)


async def get_order(request: Request) -> Response:
    validated = GetOrderValidator(**dict(request.path_params))

    data = htx.get_order(client_order_id=validated.client_order_id)

    return JSONResponse(data)


async def convert(request: Request) -> Response:
    try:
        body = await request.json()
        validated = OrderValidator(**body)

        equivalent_coins = {
            "BSC-USD": "USDT",
        }
        origin_coin = equivalent_coins.get(
            validated.origin_coin.lower(),
            validated.origin_coin,
        ).lower()
        destination_coin = equivalent_coins.get(
            validated.destination_coin.lower(),
            validated.destination_coin,
        ).lower()

        balance_data = htx.balance(HTX_ACCOUNT_ID)

        balances = []
        for balance in balance_data["balances"]:
            if origin_coin == balance["currency"]:
                balances.append(balance)

        log.info(f"htx balance: {balances}")

        amount = validated.amount

        if origin_coin == "usdt":
            htx.order(
                symbol=f"{destination_coin}usdt",
                amount=amount,
                client_order_id=f"{validated.client_order_id}_buy",
                order_type=HTXOrderType.BUY,
            )
            order_detail = htx.get_order(f"{validated.client_order_id}_buy")
            amount = order_detail["filled-amount"]
            fee = order_detail["fee"]

            message = (
                f"buy order submitted for {validated.client_order_id}"
                f"amount: {amount}, fee: {fee}, symbol: {origin_coin}{destination_coin}"
            )
            log.info(message)
        elif destination_coin == "usdt":
            htx.order(
                symbol=f"{origin_coin}usdt",
                amount=amount,
                client_order_id=f"{validated.client_order_id}_sell",
                order_type=HTXOrderType.SELL,
            )
            order_detail = htx.get_order(f"{validated.client_order_id}_sell")
            amount = order_detail["filled-cash-amount"]
            fee = order_detail["fee"]

            message = (
                f"sell order submitted for {validated.client_order_id}"
                f"amount: {amount}, fee: {fee}, symbol: {origin_coin}{destination_coin}"
            )
            log.info(message)
        else:
            htx.order(
                symbol=f"{origin_coin}usdt",
                amount=amount,
                client_order_id=f"{validated.client_order_id}_sell",
                order_type=HTXOrderType.SELL,
            )
            mid_order_detail = htx.get_order(f"{validated.client_order_id}_sell")
            amount = mid_order_detail["filled-cash-amount"]
            fee = mid_order_detail["fee"]

            message = (
                f"sell order submitted for {validated.client_order_id}"
                f"amount: {amount}, fee: {fee}, symbol: {origin_coin}{destination_coin}"
            )
            log.info(message)

            order_filled_amount = decimal.Decimal(amount - fee)
            order_filled_amount = order_filled_amount.quantize(
                decimal.Decimal("0.00000001"),
                rounding=decimal.ROUND_DOWN,
            )

            htx.order(
                symbol=f"{destination_coin}usdt",
                amount=float(order_filled_amount),
                client_order_id=f"{validated.client_order_id}_buy",
                order_type=HTXOrderType.BUY,
            )
            buy_order = htx.get_order(f"{validated.client_order_id}_buy")

            amount = buy_order["filled-amount"]
            fee = buy_order["fee"]

            message = (
                f"buy order submitted for {validated.client_order_id}"
                f"amount: {amount}, fee: {fee}, symbol: {origin_coin}{destination_coin}"
            )
            log.info(message)

        result = {
            "symbol": f"{origin_coin}{destination_coin}",
            "amount": amount - fee,
        }
        return JSONResponse(result)
    except Exception as e:
        log.info(f"htx convert error: {e}")
        return JSONResponse(
            {
                "detail": str(e),
            },
            status_code=400,
        )
