from celery import Celery

from sun.applications.transaction_worker.settings import RABBIT_URL


def main():
    app = Celery(
        main='transactions',
        broker=RABBIT_URL,
    )

    worker = app.Worker(
        include=['sun.infrastructures.queues.transactions']
    )

    worker.start()


if __name__ == '__main__':
    main()
