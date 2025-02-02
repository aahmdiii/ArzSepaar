from backend.libs.crystal_intelligence import (
    CrystalIntelligenceAdapter,
)
from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    PlainTextResponse,
    Response,
)

from backend.srvs.crystal_api.api.models import (
    FilterValidator,
    TransactionValidator,
)
from backend.srvs.crystal_api.settings import (
    API_KEY,
    BASE_URL,
    CURRENCIES,
)

crystal = CrystalIntelligenceAdapter(
    api_url=BASE_URL,
    api_key=API_KEY,
    currencies=CURRENCIES,
)


async def get_ping(request: Request) -> Response:
    return PlainTextResponse("Pong")


async def get_tokens(request: Request) -> Response:
    data = crystal.get_tokens()
    return JSONResponse(data)


async def add_transaction(request: Request) -> Response:
    body = await request.json()
    validated = TransactionValidator(**body)

    result = crystal.add_transaction(**dict(validated))

    data = {
        "tx": result["tx"],
        "status": result["status"],
        "risk_score": result["riskscore"],
        "risk_volume": result["risky_volume"],
    }
    return JSONResponse(data)


async def get_transaction(request: Request) -> Response:
    validated = FilterValidator(**request.query_params)
    resp = crystal.get_transactions(txs=[validated.tx])

    if resp:
        result = resp[0]

        data = {
            "tx": result["tx"],
            "status": result["status"],
            "risk_score": result["riskscore"],
            "risk_volume": result["risky_volume"],
        }
    else:
        data = None

    return JSONResponse(data)
