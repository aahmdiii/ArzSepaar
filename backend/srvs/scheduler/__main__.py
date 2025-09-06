from time import (
    sleep,
)

from backend.clients.gateway import (
    GatewayClient,
)
from backend.libs.log import (
    log,
)

from backend.srvs.scheduler.settings import (
    GATEWAY_URL,
    INTERVAL,
)

gateway = GatewayClient(api_url=GATEWAY_URL)


def main():
    while True:
        try:
            gateway.update_expired_payments()
            log.info("orders and payments have been updated")
        except Exception as e:
            log.error(e)

        try:
            gateway.update_fees()
            log.info("fees have been updated")
        except Exception as e:
            log.error(e)

        try:
            gateway.update_prices()
            log.info("prices have been updated")
        except Exception as e:
            log.error(e)

        try:
            gateway.send_subscription_customer_emails()
            log.info("emails have been sent")
        except Exception as e:
            log.error(e)

        try:
            gateway.update_fiat_availability()
            log.info("fiat availability have been updated")
        except Exception as e:
            log.error(e)

        sleep(INTERVAL)


if __name__ == "__main__":
    main()
