import json
from time import sleep

from backend.libs.log import log
from backend.libs.networks.http import HttpClient
from backend.libs.rabbit import RabbitConnection, RabbitAdapter
from backend.srvs.hooker.settings import RABBIT_URL, QUEUE

connection = RabbitConnection(url=RABBIT_URL)
client = HttpClient(
    headers={
        "content-type": "application/json",
    },
)
queue = RabbitAdapter(
    connection=connection,
    queue=QUEUE,
)


def hooker(hook: dict):
    for _ in range(3):
        try:
            data = json.dumps(hook["invoice"])
            resp = client.post(url=hook["url"], data=data)
            log.info("done!")
            break
        except Exception as e:
            log.warning("error")
            sleep(5)


def main():
    log.info("hooker is dancing!")

    queue.consume(hooker)
    connection.start_consuming()


if __name__ == "__main__":
    main()
