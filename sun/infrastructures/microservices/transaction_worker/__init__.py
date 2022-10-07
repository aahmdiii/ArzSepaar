from sun.applications.transaction_worker.__main__ import (
    store_transaction as _store_transaction,
    transfer_transaction as _transfer_transaction,
)
from sun.entities import Transaction


def store_transaction(transaction: Transaction) -> None:
    _store_transaction.delay(transaction)


def transfer_transaction(transaction: Transaction) -> None:
    _transfer_transaction.delay(transaction)
