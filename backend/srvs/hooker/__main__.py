import json
from time import sleep

from backend.srvs.hooker.settings import RABBIT_URL, QUEUE
from backend.libs.networks.http import HttpClient, HTTPError
from backend.libs.rabbit import RabbitConnection, RabbitAdapter
from backend.libs.log import log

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
            log.info(
                f'invoice {hook["invoice"]["invoice_id"]} '
                f'"{hook["invoice"]["invoice_status"]}" '
                f'has been sent ({resp.status_code})'
            )
            break
        except Exception as e:
            msg = (
                f'invoice {hook["invoice"]["invoice_id"]} to '
                f'{hook["url"]} failed'
            )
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
