from sun.infrastructures.queue.settings import STORE_QUEUE, TRANSFER_QUEUE
from sun.infrastructures.queue.tasks import app

if __name__ == '__main__':
    app.worker_main([
        "--app",
        "sun.infrastructures.queue.tasks",
        'worker',
        '--queues',
        f'{STORE_QUEUE},{TRANSFER_QUEUE}',
    ])
