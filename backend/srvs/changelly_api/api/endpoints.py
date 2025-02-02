from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    PlainTextResponse,
    Response,
)

from backend.libs.changelly import (
    ChangellyAdapter,
)
from backend.srvs.changelly_api.api.models import (
    AddressValidator,
    BuyOrderValidator,
    CountryValidator,
    CurrencyValidator,
    GetOrderValidator,
    OfferValidator,
    SellOrderValidator,
    WebhookOrderValidator,
)
from backend.srvs.changelly_api.settings import (
    BASE_URL,
    PRIVATE_KEY,
    PROXY,
    PUBLIC_KEY,
)

changelly = ChangellyAdapter(
    api_url=BASE_URL,
    public_key=PUBLIC_KEY,
    private_key=PRIVATE_KEY,
    proxy=PROXY,
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def countries(request: Request) -> Response:
    validated = CountryValidator(**dict(request.query_params))

    data = changelly.available_countries(validated.supported_flow)

    return JSONResponse(data)


async def currencies(request: Request) -> Response:
    validated = CurrencyValidator(**dict(request.query_params))

    data = changelly.currencies(
        supported_flow=validated.supported_flow,
        type=validated.type,
    )

    return JSONResponse(data)


async def providers(request: Request) -> Response:
    data = changelly.providers()

    return JSONResponse(data)


async def sell_offers(request: Request) -> Response:
    validated = OfferValidator(**dict(request.query_params))

    data = changelly.sell_offers(
        external_user_id=validated.external_user_id,
        currency_from=validated.currency_from,
        currency_to=validated.currency_to,
        amount_from=validated.amount_from,
        country=validated.country,
        state=validated.state,
    )

    return JSONResponse(data)


async def buy_offers(request: Request) -> Response:
    validated = OfferValidator(**dict(request.query_params))

    data = changelly.buy_offers(
        external_user_id=validated.external_user_id,
        currency_from=validated.currency_from,
        currency_to=validated.currency_to,
        amount_from=validated.amount_from,
        country=validated.country,
        state=validated.state,
    )

    return JSONResponse(data)


async def validate_address(request: Request) -> Response:
    body = await request.json()

    validated = AddressValidator(**body)

    data = changelly.validate_address(
        currency=validated.currency,
        wallet_address=validated.address,
        wallet_extra_id=validated.extra_id,
    )

    return JSONResponse(data)


async def buy_order(request: Request) -> Response:
    body = await request.json()

    validated = BuyOrderValidator(**body)

    data = changelly.buy_order(
        external_user_id=validated.external_user_id,
        external_order_id=validated.external_order_id,
        provider_code=validated.provider_code,
        currency_from=validated.currency_from,
        currency_to=validated.currency_to,
        amount=validated.amount,
        country=validated.country,
        wallet_address=validated.wallet_address,
        wallet_extra_id=validated.wallet_extra_id,
        payment_method=validated.payment_method,
        state=validated.state,
    )

    return JSONResponse(data)


async def sell_order(request: Request) -> Response:
    body = await request.json()

    validated = SellOrderValidator(**body)

    data = changelly.sell_order(
        external_user_id=validated.external_user_id,
        external_order_id=validated.external_order_id,
        provider_code=validated.provider_code,
        currency_from=validated.currency_from,
        currency_to=validated.currency_to,
        amount=validated.amount,
        country=validated.country,
        refund_address=validated.refund_address,
        payment_method=validated.payment_method,
        state=validated.state,
    )

    return JSONResponse(data)


async def orders(request: Request) -> Response:
    data = {
        "order_id": request.query_params.getlist("order_id"),
        "external_user_id": request.query_params.getlist("external_user_id"),
        "external_order_id": request.query_params.getlist("external_order_id"),
    }
    validated = GetOrderValidator(**data)

    data = changelly.orders(
        external_user_id=validated.external_user_id,
        external_order_id=validated.external_order_id,
        order_id=validated.order_id,
    )

    return JSONResponse(data)


async def parse_webhook(request: Request) -> Response:
    body = await request.json()
    validated = WebhookOrderValidator(**body)

    data = changelly.parse_webhook(dict(validated))

    return JSONResponse(data)
