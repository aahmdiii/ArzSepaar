import datetime
from random import (
    uniform,
)

from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist
from django.core.management.base import BaseCommand

from backend.srvs.gateway.gateway.crypto.exceptions import DustTransaction
from backend.srvs.gateway.gateway.crypto.models import (
    Invoice,
    Payment,
    Shop,
    Transaction,
)

User = get_user_model()


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self) -> None:
        super().__init__()
        self.UNSUCCESSFUL_RATE = 25
        self.MULTIPLE_TRANSACTION_RATE = 25
        self.DELAYED_TRANSACTION_RATE = 25

    def add_arguments(self, parser):
        # Optional argument
        parser.add_argument(
            "-s",
            "--shop",
            type=str,
            help="Shop name",
        )
        parser.add_argument(
            "-n",
            "--number",
            type=int,
            help="Number of invoices to be generated",
            default=10,
        )

    def handle(self, *args, **kwargs):
        shop_name = kwargs["shop"]
        count = kwargs["number"]

        if shop_name:
            shop = Shop.objects.filter(name=shop_name).first()
            if shop is None:
                raise ObjectDoesNotExist(f"Shop [{shop_name}] does not exist!")
        else:
            shop = Shop.objects.order_by("?").first()

        for _ in range(count):
            invoice, invoice_value_in_dollars, created_at = Invoice.mock(shop)
            invoice.save()

            # this will fix the problem with creating all invoices in a single day (today)
            invoice.created_at = created_at
            invoice.save()

            payment: Payment = Payment.mock(invoice)
            payment.save()

            # decide whether payment is successful or not
            is_successful = uniform(0, 100) > self.UNSUCCESSFUL_RATE

            if not is_successful:
                payment.expired_at = payment.created_at + datetime.timedelta(minutes=40)
            else:
                # decide whether payment has multiple transactions or not
                transactions_count = 1
                if uniform(0, 100) < self.MULTIPLE_TRANSACTION_RATE:
                    transactions_count = 2

                for _ in range(transactions_count):
                    deposit = Transaction.mock(
                        payment,
                        Transaction.Type.DEPOSIT,
                        delayed=uniform(0, 100) < self.DELAYED_TRANSACTION_RATE,
                    )
                    try:
                        deposit.save()
                    except DustTransaction:
                        pass
                    payment.received_amount += deposit.amount

            payment.save()
            self.stdout.write(
                f"Added {invoice_value_in_dollars}$ "
                f"invoice: [{invoice.created_at} - {invoice.amount} {invoice.currency.name}] - "
                f"Payment: [{payment.received_amount} {payment.currency.name}]",
            )

        self.stdout.write(
            f"Added {count} invoices for shop: [{shop.name}] with id [{shop.id}]",
        )
