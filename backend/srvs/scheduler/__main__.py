from time import sleep

from backend.adapters.gateway import GatewayAdapter
from backend.libs.log import log
from backend.srvs.scheduler.settings import GATEWAY_URL

gateway = GatewayAdapter(api_url=GATEWAY_URL)


def main():
    while True:
        try:
            gateway.update_expired_invoices_and_payments()
            log.info("orders and payments has been updated")
        except Exception as e:
            log.error(e)

        try:
            gateway.update_fees()
            log.info("update fees")
        except Exception as e:
            log.error(e)

        try:
            gateway.update_prices()
            log.info("update prices")
        except Exception as e:
            log.error(e)
        sleep(60)


if __name__ == "__main__":
    main()
