from urllib.parse import urljoin

from requests import HTTPError as RequestsHTTPError, request, Response

from backend import __version__

TIMEOUT = 21


class HTTPError(RequestsHTTPError):
    pass


def _request(*, method: str, url: str, data: str = None, headers: dict = None) -> Response:
    resp = request(
        method=method,
        url=url,
        data=data,
        headers=headers,
        timeout=TIMEOUT,
    )
    if not resp.ok:
        err = HTTPError()
        err.strerror = resp.text
        err.errno = resp.status_code
        err.request = resp.request
        err.response = resp

        raise err

    return resp


def get(*, url: str, headers: dict) -> Response:
    resp = _request(method="get", url=url, headers=headers)

    return resp


def post(*, url: str, data: str = None, headers: dict) -> Response:
    resp = _request(method="post", url=url, data=data, headers=headers)

    return resp


class BaseHttpClient:
    base_url: str = None
    headers: dict = {
        'User-Agent': f'Sun {__version__}',
    }

    def __init__(self, *, base_url: str = None, headers: dict = None):
        self.base_url = base_url
        if headers:
            self.headers |= headers

    def _request(self, *, method: str, url: str, data: str = None, headers: dict = None) -> Response:
        if self.base_url:
            _url = urljoin(self.base_url, url)
        else:
            _url = url

        _headers = self.headers
        if headers:
            _headers |= headers

        return _request(method=method, url=_url, data=data, headers=_headers)


class HttpClient(BaseHttpClient):
    def get(self, *, url: str, headers: dict = None) -> Response:
        return self._request(method="get", url=url, headers=headers)

    def post(self, *, url: str, data: str = None, headers: dict = None) -> Response:
        return self._request(method="post", url=url, data=data, headers=headers)
