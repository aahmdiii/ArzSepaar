from random import (
    random,
)

from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist
from django.core.management.base import BaseCommand

from backend.srvs.gateway.gateway.api.exceptions import DustTransaction
from backend.srvs.gateway.gateway.api.models import (
    Invoice,
    Shop,
    Transaction,
    TransactionRequest,
)
from backend.srvs.gateway.gateway.api.settings import (
    MOCK_TRANSACTION_EXPIRED_RATE,
)

User = get_user_model()


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self) -> None:
        super().__init__()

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
            invoice = Invoice.mock(shop)
            invoice.save()

            transaction_request: TransactionRequest = TransactionRequest.mock(invoice)
            transaction_request.save()

            if random() > MOCK_TRANSACTION_EXPIRED_RATE:
                deposit = Transaction.mock(
                    transaction_request,
                    Transaction.Type.DEPOSIT,
                )

                try:
                    deposit.save()
                except DustTransaction:
                    pass

            transaction_request.extract_internal_transactions()
            transaction_request.save()

            self.stdout.write(
                f"Added {invoice.standard_amount} {invoice.currency.name} "
                f"invoice: [{transaction_request.standard_status} @ {invoice.created_at} - {invoice.amount} {invoice.currency.name}] - "
                f"Payment: [{transaction_request.received_amount} {transaction_request.currency.name}] ",
            )

        self.stdout.write(
            f"Added {count} invoices for shop: [{shop.name}] with id [{shop.id}]",
        )
