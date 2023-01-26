from celery import Celery
from sun.srvs.scheduler.settings import SCHEDULE

app = Celery(
    'scheduler',
    include=[
        'sun.srvs.scheduler.celery.tasks'
    ]
)
app.config_from_object('sun.srvs.scheduler.celery.config')
app.conf.beat_schedule = {
    "expiration-task": {
        "task": "sun.srvs.scheduler.celery.tasks.check",
        "schedule": SCHEDULE
    }
}
