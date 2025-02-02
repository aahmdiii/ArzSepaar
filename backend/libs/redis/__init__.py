import json

import redis as _redis
from redis.typing import (
    ExpiryT,
)
from typing_extensions import (
    Self,
)


class RedisAdapter:
    def __init__(self: Self, url: str) -> None:
        self.client = _redis.Redis.from_url(
            url=url,
        )

    def get(self: Self, name: str) -> dict | list | None:
        value_bytes = self.client.get(name)

        value = None
        if value_bytes:
            value = json.loads(value_bytes)

        return value

    def set(
        self: Self,
        name: str,
        value: dict | list,
        expire: ExpiryT | None = None,
    ) -> bool:
        _value = json.dumps(value)
        if not self.client.set(name, _value, ex=expire, get=True):
            return True
        return False

    def delete(self: Self, name: str) -> bool:
        if self.client.delete(name):
            return True
        return False
