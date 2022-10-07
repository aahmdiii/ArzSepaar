import random
from copy import deepcopy

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from sun.applications.gateway.gateway.crypto.models import (
    Shop,
    Order,
    Coin
)
from sun.applications.gateway.gateway.crypto.settings import PRICE_DECIMALS
from django.core.exceptions import ObjectDoesNotExist

User = get_user_model()


class Command(BaseCommand):
    help = 'Add random orders'

    def __init__(self):
        super().__init__()
        self.ORDERS_IN_MONTH = 30
        self.UNSUCCESSFUL_RATE = 25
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
        chars = "a b c d e f g h i j k l m n o p q r s t u v w x y z"
        chars += chars.upper()
        chars += "1 2 3 4 5 6 7 8 9 0"
        self.chars = chars.split()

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

            random.shuffle(self.chars)
            data["private_key"] = ''.join(self.chars[:16])

            random.shuffle(self.chars)
            data["address"] = ''.join(self.chars[:16])

            day = random.randint(1, 28)
            str_day = f"0{day}" if day < 10 else f"{day}"
            hour = random.randint(1, 20)
            str_hour = f"0{hour}" if hour < 10 else f"{hour}"

            data["created_at"] = month.format(str_day, str_hour)
            data["modified_at"] = month.format(str_day, str_hour)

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

            successful_prob = random.uniform(0, 100)
            if successful_prob < self.UNSUCCESSFUL_RATE:
                received_amount = max(0, data["expected_amount"] - 1)
                data["received_amount"] = received_amount

            else:
                received_amount = data["expected_amount"]
                hour += 1
                str_hour = f"0{hour}" if hour < 10 else f"{hour}"
                verified_date = month.format(str_day, str_hour)
                data["verified_at"] = verified_date
                data["received_amount"] = received_amount

            order = Order(
                **data
            )
            order.save()

        self.stdout.write(
            f"Added {count} orders for shop: [{shop.name}] with id [{shop.id}]"
        )
