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
    Cipher,
)
from backend.srvs.callback_api.settings import (
    GATEWAY_REQUESTS_QUEUE,
    RABBIT_URL,
    WEBHOOK_SECRET,
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)


async def get_ping(request: Request) -> Response:
    return JSONResponse({"result": "Pong"})


async def update_kyc_view(request: Request) -> Response:
    headers = request.headers
    body = await request.body()
    body_str = body.decode("utf-8")

    digest = headers.get("X-Payload-Digest")

    if not Cipher.verify(WEBHOOK_SECRET, body_str, digest):
        raise Exception("Invalid signature!")

    body = await request.json()
    gateway.update_kyc_state(details=body)
    return Response(status_code=200)
