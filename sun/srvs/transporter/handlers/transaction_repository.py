import json

import redis


class TransactionRepository:
    rdm: redis.Redis

    def __init__(
            self,
            transactions_redis_uri: str

    ):
        self.rdm = redis.Redis.from_url(url=transactions_redis_uri)

    def get_active_transactions(self) -> dict | None:
        keys = self.rdm.keys("*")
        if keys is None or len(keys) == 0:
            return None
        transactions = self.rdm.get(keys[0])

        string = transactions.decode('utf-8')
        tx = json.loads(string)

        return tx

    def set_active_transactions(self, transaction: json) -> set | None:
        self.rdm.set(transaction["txId"], bytes(json.dumps(transaction, ensure_ascii=False), 'utf-8'))

        return None

    def remove_transactions(self, key: str):
        self.rdm.delete(key)

    def dispose(self):
        self.rdm.close()
