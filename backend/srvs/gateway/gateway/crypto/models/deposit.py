from __future__ import annotations

from uuid import uuid4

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

    @staticmethod
    def mock(payment) -> Deposit:
        deposit: Deposit = Deposit()
        deposit.payment = payment

        deposit.created_at = payment.created_at
        deposit.modified_at = payment.modified_at
        deposit.block_date = payment.created_at
        deposit.transaction_hash = str(uuid4())
        deposit.sender = str(uuid4())
        deposit.receiver = payment.address
        deposit.amount = payment.amount
        deposit.currency = payment.currency

        return deposit
