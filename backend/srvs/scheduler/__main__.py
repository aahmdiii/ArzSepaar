from time import sleep

from backend.srvs.scheduler.settings import GATEWAY_URL
from backend.adapters.gateway import GatewayAdapter
from backend.libs.log import log

gateway = GatewayAdapter(api_url=GATEWAY_URL)


def main():
    while True:
        gateway.update_expired_orders_and_payments()
        log.info("orders and payments has been updated")

        gateway.update_fees()
        log.info("update fees")

        gateway.update_prices()
        log.info("update prices")
        sleep(60)


if __name__ == '__main__':
    main()
