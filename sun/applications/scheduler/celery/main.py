from celery import Celery
from sun.applications.scheduler.settings import SCHEDULE

app = Celery(
    'scheduler',
    include=[
        'sun.applications.scheduler.celery.tasks'
    ]
)
app.config_from_object('sun.applications.scheduler.celery.config')
app.conf.beat_schedule = {
    "expiration-task": {
        "task": "sun.applications.scheduler.celery.tasks.check",
        "schedule": SCHEDULE
    }
}
