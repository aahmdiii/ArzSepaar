import json
from urllib.parse import (
    urljoin,
)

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

    @staticmethod
    def _dict_to_query_params(dict_: dict = None) -> str:
        if not dict_:
            return ""

        query_params = []
        for k, v in dict_.items():
            query_params.append(f"{k}={v}")

        query_params_str = "&".join(query_params)

        return f"?{query_params_str}"

    def _request(
        self,
        *,
        method: str,
        url: str,
        data: dict = None,
        headers: dict = None,
    ) -> dict:
        _data = None
        if data:
            _data = json.dumps(data)

        resp = super()._request(
            method=method,
            url=url,
            data=_data,
            headers=headers,
        )

        resp_dict: dict = {}
        if resp.content:
            resp_dict = resp.json()

        return resp_dict

    def get(self: Self, *, url: str, query_params: dict = None) -> dict:
        query_params_ = self._dict_to_query_params(query_params)
        url_ = urljoin(url, query_params_)

        return self._request(method="get", url=url_)

    def post(self: Self, *, url: str, data: dict = None) -> dict:
        return self._request(method="post", url=url, data=data)
