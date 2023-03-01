from datetime import timedelta

from django.db.models import (
    Manager,
    Model,
)
from django.utils import timezone


class ShopManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class CurrencyManager(Manager):
    def get_by_natural_key(self, code: str) -> Model:
        return self.get(code=code)


class NetworkManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class InvoiceManager(Manager):
    def update_expired_statuses(self):
        now = timezone.now()
        ago = now - timedelta(minutes=60)

        orders = self.get_queryset().filter(
            created_at__lt=ago,
            status=1,
        )

        for order in orders:
            order.status = 4
            order.save()

    def get_by_natural_key(self, address: str) -> Model:
        return self.get(address=address)


class PaymentManager(Manager):
    def update_expired_date(self):
        now = timezone.now()
        payments = self.get_queryset().filter(
            due_date__lt=now,
            completed_at__isnull=True,
            expired_at__isnull=True,
        )

        for payment in payments:
            payment.expired_at = now
            payment.save()


class DepositManager(Manager):
    def get_by_natural_key(self, transaction_hash: str) -> Model:
        return self.get(transaction_hash=transaction_hash)


class WithdrawalManager(Manager):
    def get_by_natural_key(self, transaction_hash: str) -> Model:
        return self.get(transaction_hash=transaction_hash)
