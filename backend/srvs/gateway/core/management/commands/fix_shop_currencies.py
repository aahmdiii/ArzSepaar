from typing import (
    NoReturn,
)

from django.core.management import (
    BaseCommand,
)
from django.db.models import (
    QuerySet,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Currency,
    Shop,
    ShopCurrency,
)


class Command(BaseCommand):
    help = "Fix currencies of all shops"

    def handle(self: Self, *args: list, **kwargs: dict) -> NoReturn:
        shops: QuerySet[Shop] = Shop.objects.all()
        currencies: QuerySet[Currency] = Currency.objects.all()

        for shop in shops:
            for currency in currencies:
                ShopCurrency.objects.get_or_create(
                    shop=shop,
                    currency=currency,
                )

            self.stdout.write(
                f"currencies for shop: {shop.id} have been fixed",
            )
