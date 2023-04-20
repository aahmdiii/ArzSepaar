from backend.srvs.gateway.gateway.crypto.models._abstract_transaction import (
    TransactionAbstractModel,
)


class Loan(TransactionAbstractModel):
    def save(self, *args, **kwargs):
        self.fill_payment(address=self.receiver)
        super().save(*args, **kwargs)
