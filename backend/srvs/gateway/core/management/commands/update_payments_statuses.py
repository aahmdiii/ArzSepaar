from django.core.management import (
    BaseCommand,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Payment,
)


class Command(BaseCommand):
    help = "Update payments statuses"

    def handle(self: Self, *args, **kwargs):
        payments = Payment.objects.all()
        payment: Payment
        for payment in payments:
            payment.save()
            self.stdout.write(
                f"Updated Payment {payment.id}",
            )
