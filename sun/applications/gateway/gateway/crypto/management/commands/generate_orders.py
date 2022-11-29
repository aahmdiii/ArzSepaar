import string
from copy import deepcopy
from random import (
    shuffle,
    randint,
    uniform,
    sample,
)

from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist
from django.core.management.base import BaseCommand

from sun.applications.gateway.gateway.crypto.models import (
    Shop,
    Order,
    Payment,
    Coin,
    Deposit,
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
        self.PRICES = [100, 10, 500, 300]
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
        parser.add_argument('-n', '--number', type=int, help='Number of orders to be generated', default=10)

    def handle(self, *args, **kwargs):
        shop_name = kwargs['shop']
        count = kwargs['number']

        if shop_name:
            shop = Shop.objects.filter(name=shop_name).first()
            if shop is None:
                raise ObjectDoesNotExist(f"Shop [{shop_name}] does not exist!")
        else:
            shop = Shop.objects.order_by('?').first()

        order_template = {
            "shop": shop,
            "method": 1,
        }

        payment_template = {
            "deposited_at": None,
            "filled_at": None,
            "expired_at": None,
        }

        for _ in range(count):

            shuffle(self.months)
            month = self.months[0]
            day = randint(1, 28)
            str_day = f"0{day}" if day < 10 else f"{day}"
            hour = randint(1, 20)
            str_hour = f"0{hour}" if hour < 10 else f"{hour}"

            # create order
            order = deepcopy(order_template)
            order["created_at"] = month.format(str_day, str_hour)
            order["modified_at"] = month.format(str_day, str_hour)
            price = self.PRICES[randint(0, len(self.PRICES) - 1)]
            price *= 10 ** PRICE_DECIMALS
            order["fiat_amount"] = price
            order_obj = Order(**order)
            order_obj.save()

            # create payment
            payment = deepcopy(payment_template)
            payment["created_at"] = month.format(str_day, str_hour)
            payment["modified_at"] = month.format(str_day, str_hour)
            payment["order"] = order_obj
            coin = Coin.objects.order_by('?').first()
            payment["coin"] = coin
            payment["network"] = coin.networks.order_by('?').first()
            payment["expected_amount"] = (price * 10 ** coin.decimals) // coin.price
            payment["private_key"] = self._get_sample_string(16)
            payment["address"] = self._get_sample_string(16)
            payment_obj = Payment(**payment)
            payment_obj.save()

            # decide whether payment is successful or not
            is_successful = uniform(0, 100) < self.UNSUCCESSFUL_RATE
            if is_successful:
                received_amount = int(payment_obj.expected_amount - 0.1 * payment_obj.expected_amount)
                received_amount = max(0, received_amount)
            else:
                received_amount = int(payment_obj.expected_amount + 0.1 * payment_obj.expected_amount)

            # create deposit

            # deposit should be created one hour later
            hour += 1
            str_hour = f"0{hour}" if hour < 10 else f"{hour}"

            deposit = {
                "payment": payment_obj,
                "transaction_hash": self._get_sample_string(32),
                "sender": self._get_sample_string(16),
                "receiver": payment_obj.address,
                "amount": received_amount,
                "block_date": payment_obj.created_at,
                "coin": coin,
                "fiat_amount": (received_amount * coin.price) // (10 ** coin.decimals),
            }
            deposit_obj = Deposit(**deposit)
            deposit_obj.save()
            payment_obj.received_amount = received_amount

            if is_successful:
                payment_obj.deposited_at = month.format(str_day, str_hour)
                payment_obj.filled_at = month.format(str_day, str_hour)
            else:
                payment_obj.expired_at = month.format(str_day, str_hour)

            payment_obj.save()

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
            sample(
                chars,
                # without this line it won't create with replacement
                counts=[len(chars) for _ in range(len(chars))],
                k=length
            )
        )
        return result
