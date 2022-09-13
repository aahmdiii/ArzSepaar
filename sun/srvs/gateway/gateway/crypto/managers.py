from django.db.models import (
    Manager,
    Model,
)


class ShopManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class CoinManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class NetworkManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class PriceManager(Manager):
    def get_by_natural_key(self, amount: str) -> Model:
        return self.get(amount=amount)


class OrderManager(Manager):
    def get_by_natural_key(self, address: str) -> Model:
        return self.get(address=address)


class TransactionManager(Manager):
    def get_by_natural_key(self, transaction_hash: str) -> Model:
        return self.get(transaction_hash=transaction_hash)
