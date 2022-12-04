from time import sleep

from sun.applications.hooker.settings import RABBIT_URL, QUEUE
from sun.infrastructures.networks.rest import Rest
from sun.infrastructures.queue.rabbit import RabbitConnection, RabbitAdapter
from sun.interfaces.log import log

connection = RabbitConnection(url=RABBIT_URL)
queue = RabbitAdapter(
    connection=connection,
    queue=QUEUE,
)


def hooker(hook: dict):
    rest = Rest(base_url=hook["url"])
    for _ in range(5):
        try:
            rest.post(url="", data=hook["order"])
            log.info(f'order {hook["order"]["id"]} has been sent')
            break
        except Exception as e:
            log.warn(e)
            sleep(5)


def main():
    log.info("hooker is dancing!")

    queue.consume(hooker)
    connection.start_consuming()


if __name__ == "__main__":
    main()
