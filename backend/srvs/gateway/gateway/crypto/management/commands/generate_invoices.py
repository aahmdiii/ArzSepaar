import datetime
import decimal
from copy import deepcopy
from random import (
    randint,
    uniform,
)

from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist
from django.core.management.base import BaseCommand
from django.utils import timezone

from backend.srvs.gateway.gateway.crypto.management.commands._utils import (
    get_sample_string,
)
from backend.srvs.gateway.gateway.crypto.models import (
    Shop,
    Invoice,
    Payment,
    Currency,
    Deposit,
)
from backend.srvs.gateway.gateway.crypto.settings import PRICE_DECIMALS

User = get_user_model()


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self):
        super().__init__()
        self.INVOICES_IN_MONTH = 30
        self.UNSUCCESSFUL_RATE = 25
        self.UNSUCCESSFUL_HAS_TRANSACTION_RATE = 50
        self.PRICES = [100, 10, 500, 300]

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

        invoice_template = {
            "shop": shop,
            "method": 1,
        }

        payment_template = {
            "completed_at": None,
            "expired_at": None,
        }

        for _ in range(count):
            now = timezone.now()
            init_at = now - datetime.timedelta(days=randint(1, 15))

            # create invoice
            invoice = deepcopy(invoice_template)
            invoice["created_at"] = init_at
            invoice["modified_at"] = init_at
            price = self.PRICES[randint(0, len(self.PRICES) - 1)]
            price *= 10**PRICE_DECIMALS
            invoice["amount"] = decimal.Decimal(price)
            currency = Currency.objects.filter(coin__code="USDT").first()
            invoice["currency"] = currency
            invoice_obj = Invoice(**invoice)
            invoice_obj.save()

            # create payment
            payment = deepcopy(payment_template)
            payment["created_at"] = init_at + datetime.timedelta(minutes=randint(1, 2))
            payment["modified_at"] = init_at + datetime.timedelta(minutes=randint(1, 2))
            payment["invoice"] = invoice_obj
            currency = Currency.objects.order_by("?").first()
            payment["currency"] = currency
            payment["amount"] = (
                decimal.Decimal(price * 10**currency.coin.decimals)
                // currency.coin.price
            )
            payment["private_key"] = get_sample_string(16)
            payment["address"] = get_sample_string(16)
            payment_obj = Payment(**payment)
            payment_obj.save()

            # decide whether payment is successful or not
            is_successful = uniform(0, 100) < self.UNSUCCESSFUL_RATE
            if is_successful:
                received_amount = decimal.Decimal(
                    payment_obj.amount - decimal.Decimal(0.1) * payment_obj.amount
                )
            else:
                received_amount = decimal.Decimal(
                    payment_obj.amount + decimal.Decimal(0.1) * payment_obj.amount
                )

            # create deposit

            # deposit should be created one hour late
            deposit = {
                "payment": payment_obj,
                "transaction_hash": get_sample_string(32),
                "sender": get_sample_string(16),
                "receiver": payment_obj.address,
                "amount": received_amount,
                "block_date": payment_obj.created_at,
                "currency": currency,
                "fiat_amount": (received_amount * currency.coin.price)
                // (10**currency.coin.decimals),
            }
            deposit_obj = Deposit(**deposit)
            deposit_obj.save()
            payment_obj.received_crypto = received_amount

            if is_successful:
                payment_obj.completed_at = init_at + datetime.timedelta(
                    minutes=randint(3, 15)
                )
            else:
                payment_obj.expired_at = init_at + datetime.timedelta(
                    minutes=randint(16, 20)
                )

            payment_obj.save()

        self.stdout.write(
            f"Added {count} invoices for shop: [{shop.name}] with id [{shop.id}]"
        )
