import json

from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    BaseHttpClient,
)


class Rest(BaseHttpClient):
    def __init__(
        self: Self,
        *,
        base_url: str = None,
        headers: dict = None,
    ) -> None:
        _headers = {
            "content-type": "application/json",
        }

        if headers:
            _headers |= headers

        super().__init__(base_url=base_url, headers=_headers)

    def _request(
        self,
        *,
        method: str,
        url: str,
        data: dict = None,
        params: dict = None,
        headers: dict = None,
    ) -> dict:
        _data = None
        if data:
            _data = json.dumps(data)

        resp = super()._request(
            method=method,
            url=url,
            data=_data,
            params=params,
            headers=headers,
        )

        resp_dict: dict = {}
        if resp.content:
            resp_dict = resp.json()

        return resp_dict

    def get(self: Self, *, url: str, params: dict = None) -> dict:
        return self._request(method="get", url=url, params=params)

    def post(self: Self, *, url: str, data: dict = None) -> dict:
        return self._request(method="post", url=url, data=data)
