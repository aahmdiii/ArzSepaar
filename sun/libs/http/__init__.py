import json
from typing import Any
from uuid import uuid4

from requests import HTTPError, request, Response


def _request(method: str, url: str, *, data: str = None, headers: dict):
    resp = request(method=method, url=url, data=data, headers=headers)
    if not resp.ok:
        err = HTTPError()
        err.strerror = resp.text
        err.errno = resp.status_code
        err.request = resp.request
        err.response = resp

        raise err

    return resp


def get(url: str, *, headers: dict):
    resp = _request(method="get", url=url, headers=headers)

    return resp


def post(url: str, *, data: str = None, headers: dict):
    resp = _request(method="post", url=url, data=data, headers=headers)

    return resp


class BaseHttpClient:
    base_url: str = None
    headers: dict = {}

    def __init__(self, *, base_url: str = None, headers: dict = None):
        self.base_url = base_url
        if headers:
            self.headers = headers

    def _request(self, method: str, url: str, *, data: str = None, headers: dict = None) -> Response:
        if self.base_url:
            _url = self.base_url + url
        else:
            _url = url

        _headers = self.headers
        if headers:
            _headers = {**_headers, **headers}

        return _request(method=method, url=_url, data=data, headers=_headers)


class HttpClient(BaseHttpClient):
    def get(self, url: str, *, headers: dict = None) -> Any:
        return self._request(method="get", url=url, headers=headers)

    def post(self, url: str, *, data: str = None, headers: dict = None) -> Any:
        return self._request(method="post", url=url, data=data, headers=headers)


class Rest(HttpClient):
    def __init__(self, *, base_url=None, headers=None):
        _headers = {
            "content-type": "application/json",
            **headers
        }
        super().__init__(base_url=base_url, headers=_headers)

    def _request(self, method: str, url: str, *, data: dict = None, headers: dict = None) -> dict:
        _data = None
        if data:
            _data = json.dumps(data)

        resp = super()._request(method=method, url=url, data=_data, headers=headers)
        return resp.json()


class JsonRpc(BaseHttpClient):
    version: str = "2.0"

    def call(self, method: str, *, id_: str = None, params: list = None, url: str = None):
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
