import json
from uuid import uuid4

from backend.libs.networks.http import BaseHttpClient


class JsonRpc(BaseHttpClient):
    version: str = "2.0"

    def __init__(self, *, base_url: str = None, headers: dict = None):
        _headers = {
            "content-type": "application/json",
        }

        if headers:
            _headers |= headers

        super().__init__(base_url=base_url, headers=_headers)

    def call(
        self, method: str, *, id_: str = None, params: list = None, url: str = None
    ):
        if id_:
            _id = id_
        else:
            _id = str(uuid4())

        payload = json.dumps(
            {
                "jsonrpc": self.version,
                "id": _id,
                "method": method,
                "params": params,
            }
        )

        resp = self._request(method="post", url=url, data=payload)
        result = resp.json()

        return result
