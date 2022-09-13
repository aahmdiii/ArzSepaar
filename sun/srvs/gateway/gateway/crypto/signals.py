from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from sun.srvs.gateway.gateway.crypto.models import (
    Coin,
    Order,
    Transaction,
)


@receiver(post_save, sender=Transaction)
def verify_order(instance: Transaction, **kwargs: str) -> None:
    # get corresponding order
    order = Order.objects.filter(address=instance.receiver).first()

    # increment amount
    order.received_amount += instance.amount

    # check sum of received tokens exceeds to total order price
    coin_price = (
        Coin.objects.filter(networks__id=order.network.id).first().price
    )

    # TODO this should be a little less severe to decide
    #  whether a series of payments are valid or not
    #  for example $100 order should be accepted at $99.5
    if order.received_amount * coin_price >= order.price.amount:
        order.verified_at = timezone.now()

    order.save()
