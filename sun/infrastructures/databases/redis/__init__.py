import redis as _redis


class RedisAdapter:
    def __init__(self, url: str):
        self.client = _redis.Redis.from_url(
            url=url,
        )

    def get(self, name: str) -> str:
        data_bytes = self.client.get(name)
        data_str = data_bytes.decode('utf-8')

        return data_str

    def set(self, name: str, value: str) -> bool:
        if self.client.set(name, value):
            return True
        return False

    def delete(self, name: str) -> bool:
        if self.client.delete(name):
            return True
        return False
