from urllib.parse import (
    urljoin,
)

from requests import (
    HTTPError as RequestsHTTPError,
    Response,
    request,
)
from typing_extensions import (
    Self,
)

TIMEOUT = 600


class HTTPError(RequestsHTTPError):
    pass


def _request(
    *,
    method: str,
    url: str,
    data: str = None,
    params: dict = None,
    headers: dict = None,
) -> Response:
    resp = request(
        method=method,
        url=url,
        data=data,
        headers=headers,
        timeout=TIMEOUT,
        params=params,
    )
    if not resp.ok:
        err = HTTPError()
        err.strerror = resp.text
        err.errno = resp.status_code
        err.request = resp.request
        err.response = resp

        raise err

    return resp


class BaseHttpClient:
    base_url: str = None
    headers: dict = {
        "User-Agent": "Sun 0.1.1",
        "Accept-Encoding": "gzip, deflate, br",
    }

    def __init__(
        self: Self,
        *,
        base_url: str = None,
        headers: dict = None,
    ) -> None:
        self.base_url = base_url
        if headers:
            self.headers |= headers

    def _request(
        self,
        *,
        method: str,
        url: str,
        data: str = None,
        params: dict = None,
        headers: dict = None,
    ) -> Response:
        _url = urljoin(self.base_url, url) if self.base_url else url

        _headers = self.headers
        if headers:
            _headers |= headers

        return _request(
            method=method,
            url=_url,
            data=data,
            params=params,
            headers=_headers,
        )


class HttpClient(BaseHttpClient):
    def get(
        self: Self,
        *,
        url: str,
        params: dict = None,
        headers: dict = None,
    ) -> Response:
        return self._request(method="get", url=url, params=params, headers=headers)

    def post(
        self: Self,
        *,
        url: str,
        data: str = None,
        headers: dict = None,
    ) -> Response:
        return self._request(method="post", url=url, data=data, headers=headers)
