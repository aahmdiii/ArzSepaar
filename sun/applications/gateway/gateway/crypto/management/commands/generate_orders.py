import random
import string
from copy import deepcopy

from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist
from django.core.management.base import BaseCommand

from sun.applications.gateway.gateway.crypto.models import (
    Shop,
    Order,
    Coin,
    Transaction,
)
from sun.applications.gateway.gateway.crypto.settings import PRICE_DECIMALS

User = get_user_model()


class Command(BaseCommand):
    help = 'Add random orders'

    def __init__(self):
        super().__init__()
        self.ORDERS_IN_MONTH = 30
        self.UNSUCCESSFUL_RATE = 25
        self.UNSUCCESSFUL_HAS_TRANSACTION_RATE = 50
        self.PRICES = ["100", "10", "500", "300"]
        self.months = [
            "2022-01-{}T{}:00:00.000Z",
            "2022-02-{}T{}:00:00.000Z",
            "2022-03-{}T{}:00:00.000Z",
            "2022-05-{}T{}:00:00.000Z",
            "2022-06-{}T{}:00:00.000Z",
            "2022-07-{}T{}:00:00.000Z",
            "2022-08-{}T{}:00:00.000Z",
            "2022-09-{}T{}:00:00.000Z",
            "2022-10-{}T{}:00:00.000Z",
        ]

    def add_arguments(self, parser):
        # Optional argument
        parser.add_argument('-s', '--shop', type=str, help='Shop name', )
        parser.add_argument(
            '-n',
            '--number',
            type=int,
            help='Number of orders to be generated',
            default=10
        )

    def handle(self, *args, **kwargs):
        shop_name = kwargs['shop']
        count = kwargs['number']

        if shop_name:
            shop = Shop.objects.filter(name=shop_name).first()
            if shop is None:
                raise ObjectDoesNotExist(f"Shop [{shop_name}] does not exist!")
        else:
            shop = Shop.objects.order_by('?').first()

        order_idx = 0

        template = {
            "shop": shop,
            "method": 1,
            "verifier": User.objects.filter(username="admin@zion.ae").first(),
            "verified_at": None,
            "rejected_at": None
        }

        for _ in range(count):
            random.shuffle(self.months)
            month = self.months[0]
            order_idx += 1

            data = deepcopy(template)
            data["private_key"] = self._get_sample_string(16)
            data["address"] = self._get_sample_string(16)

            day = random.randint(1, 28)
            str_day = f"0{day}" if day < 10 else f"{day}"
            hour = random.randint(1, 20)
            str_hour = f"0{hour}" if hour < 10 else f"{hour}"

            data["created_at"] = month.format(str_day, str_hour)
            data["modified_at"] = month.format(str_day, str_hour)
            data["expired_at"] = month.format(str_day, str_hour)

            coin = Coin.objects.order_by('?').first()
            data["coin"] = coin

            # pick a random network
            network = coin.networks.order_by('?').first()
            data["network"] = network

            price = self.PRICES[random.randint(0, len(self.PRICES) - 1)]
            price = float(price) * 10 ** PRICE_DECIMALS
            data["fiat_amount"] = price
            data["expected_amount"] = (
                    (price * 10 ** coin.decimals) // coin.price
            )

            received_amount: float
            hour += 1
            str_hour = f"0{hour}" if hour < 10 else f"{hour}"
            transaction = None
            if random.uniform(0, 100) < self.UNSUCCESSFUL_RATE:
                expected_amount = int(
                    data["expected_amount"] - 0.1 * data["expected_amount"]
                )
                received_amount = max(0, expected_amount)
                data["received_amount"] = received_amount
                examined_date = month.format(str_day, str_hour)
                data["rejected_at"] = examined_date

                if (
                        random.uniform(0, 100) <
                        self.UNSUCCESSFUL_HAS_TRANSACTION_RATE
                ):
                    transaction = Transaction(
                        type=Transaction.Type.DEPOSIT,
                        sender=self._get_sample_string(16),
                        receiver=data["address"],
                        amount=int(received_amount - 0.1 * received_amount),
                        transaction_hash=self._get_sample_string(32),
                        block_date=examined_date,
                        coin=coin,
                        fiat_amount=int(
                            (expected_amount * coin.price) //
                            (10 ** coin.decimals)
                        )
                    )

            else:
                received_amount = data["expected_amount"]
                verified_date = month.format(str_day, str_hour)
                data["verified_at"] = verified_date
                data["received_amount"] = received_amount
                transaction = Transaction(
                    type=Transaction.Type.DEPOSIT,
                    sender=self._get_sample_string(16),
                    receiver=data["address"],
                    amount=int(received_amount + 0.1 * received_amount),
                    transaction_hash=self._get_sample_string(32),
                    block_date=month.format(str_day, str_hour),
                    coin=coin,
                    fiat_amount=int(
                        (data["expected_amount"] * coin.price) //
                        (10 ** coin.decimals)
                    )
                )

            order = Order(
                **data
            )
            order.save()

            if transaction:
                transaction.save()

        self.stdout.write(
            f"Added {count} orders for shop: [{shop.name}] with id [{shop.id}]"
        )

    @staticmethod
    def _get_sample_string(length: int):
        chars = string.ascii_uppercase
        chars += string.digits
        if length > len(chars):
            chars = chars * (
                int(length / len(chars))
                if length % len(chars) == 0
                else int(length / len(chars)) + 1
            )

        result = ''.join(
            random.sample(
                chars,
                # without this line it won't create with replacement
                counts=[len(chars) for _ in range(len(chars))],
                k=length
            )
        )
        return result
