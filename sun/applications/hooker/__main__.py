import json
from time import sleep

from sun.applications.hooker.settings import RABBIT_URL, QUEUE
from sun.infrastructures.networks.http import HttpClient, HTTPError
from sun.infrastructures.queue.rabbit import RabbitConnection, RabbitAdapter
from sun.interfaces.log import log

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
            data = json.dumps(hook["order"])
            resp = client.post(url=hook["url"], data=data)
            log.info(f'order {hook["order"]["id"]} "{hook["order"]["status"]}" has been sent ({resp.status_code})')
            break
        except Exception as e:
            msg = f'order {hook["order"]["id"]} to {hook["url"]} failed'
            if isinstance(e, HTTPError):
                msg += f" ({e.strerror})"
            log.warning(msg)
            sleep(5)


def main():
    log.info("hooker is dancing!")

    queue.consume(hooker)
    connection.start_consuming()


if __name__ == "__main__":
    main()
