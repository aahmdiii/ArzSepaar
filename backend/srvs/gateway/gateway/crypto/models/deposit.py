from __future__ import annotations
from django.db.models import BigIntegerField

from backend.srvs.gateway.gateway.crypto.exceptions import (
    DustTransaction,
    InvalidCurrency,
    MultipleDeposit,
)

from backend.srvs.gateway.gateway.crypto.models._abstract_transaction import (
    TransactionAbstractModel,
)


class Deposit(TransactionAbstractModel):
    fiat_amount: BigIntegerField[int] = BigIntegerField(null=True)

    def __str__(self) -> str:
        return self.transaction_hash

    def save(self, *args, **kwargs):
        self.fill_payment(address=self.receiver)
        payment = self.payment

        if not payment.enough(self.amount):
            raise DustTransaction()

        if payment.currency != self.currency:
            raise InvalidCurrency()

        if payment.deposits.exists():
            raise MultipleDeposit()

        super().save(*args, **kwargs)

        payment.received_amount += self.amount

        payment.save()
