from time import sleep

from sun.applications.scheduler.settings import GATEWAY_URL
from sun.infrastructures.microservices.gateway import GatewayAdapter
from sun.interfaces.log import log

gateway = GatewayAdapter(api_url=GATEWAY_URL)


def main():
    while True:
        gateway.update_expired_orders_and_payments()
        log.info("orders and payments has been updated")
        sleep(60)


if __name__ == '__main__':
    main()
