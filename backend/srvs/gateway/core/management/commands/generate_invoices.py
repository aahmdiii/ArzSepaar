from random import (
    random,
)

from django.core.exceptions import (
    ObjectDoesNotExist,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.exceptions import (
    DustTransaction,
)
from backend.srvs.gateway.core.management.commands._shared import (
    GenerateCommand,
)
from backend.srvs.gateway.core.models import (
    Invoice,
    Shop,
    Transaction,
    TransactionRequest,
)
from backend.srvs.gateway.core.settings import (
    MOCK_TRANSACTION_EXPIRED_RATE,
)


class Command(GenerateCommand):
    help = "Generate random invoices"

    def handle(self: Self, *args, **kwargs):
        shop_name = kwargs["shop"]
        number = kwargs["number"]

        if shop_name:
            shop = Shop.objects.filter(name=shop_name).first()
            if shop is None:
                raise ObjectDoesNotExist(f"Shop [{shop_name}] does not exist!")
        else:
            shop = Shop.objects.order_by("?").first()

        for _ in range(number):
            invoice = Invoice.mock(shop)
            invoice.save()

            transaction_request: TransactionRequest = TransactionRequest.mock(
                invoice,
            )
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
                f"invoice: [{transaction_request.standard_status} @"
                f" {invoice.created_at} -"
                f" {invoice.amount} {invoice.currency.name}] - "
                f"Payment: [{transaction_request.received_amount} "
                f"{transaction_request.currency.name}] ",
            )

        self.stdout.write(
            f"Added {number} invoices for shop: [{shop.name}] with id [{shop.id}]",
        )
