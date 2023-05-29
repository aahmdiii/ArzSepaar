import json
from time import sleep

from backend.libs.log import log
from backend.libs.networks.http import HttpClient
from backend.libs.rabbit import RabbitAdapter
from backend.srvs.hooker.settings import QUEUE, RABBIT_URL

client = HttpClient(
    headers={
        "content-type": "application/json",
    },
)
queue = RabbitAdapter(
    url=RABBIT_URL,
    queue=QUEUE,
)


def hooker(hook: dict):
    for _ in range(3):
        try:
            data = json.dumps(hook["invoice"])
            client.post(url=hook["url"], data=data)
            log.info("done!")
            break
        except Exception:
            log.warning("error")
            sleep(5)


def main():
    log.info("hooker is dancing!")

    queue.consume(hooker)


if __name__ == "__main__":
    main()
