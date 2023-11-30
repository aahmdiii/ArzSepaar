import json
from time import (
    sleep,
)

from backend.clients.gateway import (
    AsyncGatewayClient,
)
from backend.libs import (
    cipher,
)
from backend.libs.log import (
    log,
)
from backend.libs.networks.http import (
    HttpClient,
    HTTPError,
)
from backend.libs.rabbit import (
    RabbitAdapter,
)
from backend.srvs.hooker.settings import (
    GATEWAY_REQUESTS_QUEUE,
    QUEUE,
    RABBIT_URL,
)

client = HttpClient(
    headers={
        "content-type": "application/json",
    },
)
queue = RabbitAdapter(
    url=RABBIT_URL,
    queue=QUEUE,
)

gateway = AsyncGatewayClient(
    rabbit_url=RABBIT_URL,
    queue=GATEWAY_REQUESTS_QUEUE,
)


def hooker(hook: dict):
    status: int
    data = json.dumps(hook["payment"])

    for _ in range(3):
        try:
            hmac_secret = json.dumps(hook["hmac_secret"])
            signature = cipher.sign(data, hmac_secret)
            response = client.post(
                url=hook["url"],
                data=data,
                headers={"X-Signature": signature},
            )

            status = response.status_code
            log.info("done!")
            break
        except HTTPError as e:
            log.warning(f"error: {e}")
            status = e.errno
            sleep(5)
        except Exception as e:
            log.warning(f"error: {e}")
            status = -1
            sleep(5)

    gateway.create_hook(
        details={
            "shop": hook["shop"],
            "webhook_url": hook["url"],
            "status": status,
            "payload": data,
        },
    )


def main():
    log.info("hooker is dancing!")

    queue.consume(hooker)


if __name__ == "__main__":
    main()
