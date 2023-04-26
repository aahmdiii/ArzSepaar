import datetime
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
from backend.srvs.gateway.gateway.crypto.models import Coin, Shop, Withdrawal
from backend.srvs.gateway.gateway.crypto.settings import PRICE_DECIMALS

User = get_user_model()


class Command(BaseCommand):
    help = "Add random withdraw"

    def __init__(self) -> None:
        super().__init__()
        self.UNSUCCESSFUL_RATE = 25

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
            help="Number of withdrawals to be generated",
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
            now = timezone.now()
            created_at = now - datetime.timedelta(days=randint(1, 15))
            execution_at = created_at + datetime.timedelta(minutes=randint(1, 59))

            # create payment
            withdraw = {
                "delivered_at": None,
                "failed_at": None,
                "created_at": created_at,
                "modified_at": created_at,
                "shop": shop,
                "address": get_sample_string(64),
            }

            currency = Coin.objects.get(code="USDT")
            withdraw["currency"] = currency
            withdraw["network"] = currency.networks.order_by("?").first()

            amount = randint(1, 2200)
            withdraw["fiat_amount"] = amount * 10**PRICE_DECIMALS
            withdraw["crypto_amount"] = amount * 10**currency.decimals

            is_successful = uniform(0, 100) > self.UNSUCCESSFUL_RATE
            if is_successful:
                withdraw["status"] = Withdrawal.Status.COMPLETED
                withdraw["delivered_at"] = execution_at
                withdraw["transaction_hash"] = get_sample_string(80)
            else:
                withdraw["status"] = Withdrawal.Status.FAILED
                withdraw["failed_at"] = execution_at

            withdraw_obj = Withdrawal(**withdraw)
            withdraw_obj.save()

        self.stdout.write(
            f"Added {count} orders for shop: [{shop.name}] with id [{shop.id}]",
        )
