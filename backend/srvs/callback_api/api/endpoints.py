import json

from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
    Response,
)

from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs.cipher import (
    verify,
)
from backend.srvs.callback_api.settings import (
    CHANGELLY_PUBLIC_KEY,
    CHANGELLY_WEBHOOK_SECRET,
    GATEWAY_QUEUE,
    RABBIT_URL,
    SUMSUB_WEBHOOK_SECRET,
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_QUEUE,
)


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def update_kyc_view(request: Request) -> Response:
    headers = request.headers
    body = await request.body()
    body_str = body.decode("utf-8")

    digest = headers.get("X-Payload-Digest")

    if not verify(SUMSUB_WEBHOOK_SECRET, body_str, digest):
        raise Exception("Invalid signature!")

    body = await request.json()
    gateway.update_kyc_state(details=body)
    return Response(status_code=200)


async def update_fiat_payment_status(request: Request) -> Response:
    headers = request.headers
    body = await request.json()

    api_key = headers.get("x-callback-api-key")

    if api_key != CHANGELLY_PUBLIC_KEY:
        raise Exception("Invalid api key!")

    signature = headers.get("x-callback-signature")
    signature_payload = json.dumps({"orderId": body["orderId"]})

    if not verify(CHANGELLY_WEBHOOK_SECRET, signature_payload, signature):
        raise Exception("Invalid signature!")

    gateway.update_fiat_payment_status(details=body)
    return Response(status_code=200)
