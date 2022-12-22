from sun.applications.scheduler.celery.main import app
from sun.applications.scheduler.settings import GATEWAY_URL
from sun.infrastructures.networks.http import HttpClient
from sun.interfaces.log import log

http_client = HttpClient(base_url=GATEWAY_URL)


@app.task
def check():
    order_res = http_client.post(url='/_api/orders/update-expired-status/')
    log.info(f"Orders status has been updated ({order_res.status_code})")

    http_client.post(url='/_api/payments/update-expired-date/')
    log.info(f"Payments expiration data has been updated ({order_res.status_code})")
