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
        proxy: str = None,
    ) -> None:
        super().__init__(base_url=base_url, headers=headers, proxy=proxy)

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

    def get(
        self: Self,
        *,
        url: str,
        params: dict = None,
        headers: dict = {},
    ) -> dict | list:
        return self._request(method="get", url=url, params=params, headers=headers)

    def post(
        self: Self,
        *,
        url: str,
        data: dict = None,
        headers: dict = None,
        params: dict = None,
    ) -> dict:
        _headers = headers or {}
        _headers = _headers | {"content-type": "application/json"}
        return self._request(
            method="post",
            url=url,
            data=data,
            headers=_headers,
            params=params,
        )

    def patch(
        self: Self,
        *,
        url: str,
        data: dict = None,
        headers: dict = None,
        params: dict = None,
    ) -> dict:
        _headers = headers or {}
        _headers = _headers | {"content-type": "application/json"}
        return self._request(
            method="patch",
            url=url,
            data=data,
            headers=_headers,
            params=params,
        )
