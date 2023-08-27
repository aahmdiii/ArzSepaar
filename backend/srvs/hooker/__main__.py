import json
from time import sleep

from backend.libs.cipher import Cipher
from backend.libs.log import log
from backend.libs.networks.http import HttpClient
from backend.libs.rabbit import RabbitAdapter
from backend.srvs.hooker.settings import QUEUE, RABBIT_URL, PRIVATE_KEY

client = HttpClient(
    headers={
        "content-type": "application/json",
    },
)
queue = RabbitAdapter(
    url=RABBIT_URL,
    queue=QUEUE,
)
cipher = Cipher(private_key=PRIVATE_KEY)


def hooker(hook: dict):
    for _ in range(3):
        try:
            data = json.dumps(hook["payment"])
            sign = cipher.sign(data)
            client.post(url=hook["url"], data=data, headers={"X-Sign": sign})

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
