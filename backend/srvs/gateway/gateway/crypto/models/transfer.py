from backend.srvs.gateway.gateway.crypto.models._abstract_transaction import (
    TransactionAbstractModel,
)


class Transfer(TransactionAbstractModel):
    def save(self, *args, **kwargs):
        self.fill_payment(address=self.sender)
        super().save(*args, **kwargs)
