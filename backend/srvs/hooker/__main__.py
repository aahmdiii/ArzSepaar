import json
from time import sleep

from backend.libs.cipher import Cipher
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
            data = json.dumps(hook["payment"])
            hmac_secret = json.dumps(hook["hmac_secret"])
            signature = Cipher.sign(data, hmac_secret)
            client.post(url=hook["url"], data=data, headers={"X-Signature": signature})

            log.info("done!")
            break
        except Exception as e:
            log.warning(f"error: {e}")
            sleep(5)


def main():
    log.info("hooker is dancing!")

    queue.consume(hooker)


if __name__ == "__main__":
    main()
