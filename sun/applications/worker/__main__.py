from environs import Env

from sun.infrastructures.queue.tasks import app

env = Env()
env.read_env()

QUEUE = env.str("QUEUE")

if __name__ == '__main__':
    app.worker_main([
        "--app",
        "sun.infrastructures.queue.tasks",
        'worker',
        '--queues',
        f'{QUEUE}',
    ])
