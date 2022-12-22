from sun.applications.scheduler.celery.main import app

if __name__ == '__main__':
    app.worker_main(
        [
            'worker',
            '--loglevel=DEBUG',
            '-B',
        ]
    )
