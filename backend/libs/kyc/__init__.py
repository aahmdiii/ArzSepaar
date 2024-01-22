import time

import requests
from typing_extensions import (
    Self,
)

from backend.libs.cipher import (
    sign,
)


class KYCError(Exception):
    pass


class KYC:
    def __init__(
        self,
        secret_key: str,
        app_token: str,
        base_url: str,
        requests_timeout: int = 60,
    ) -> None:
        self.secret_key = secret_key
        self.app_token = app_token
        self.base_url = base_url
        self.requests_timeout = requests_timeout

    def get_applicant_data(self: Self, applicant_id: str) -> dict:
        url = self.base_url + "/resources/applicants/" + applicant_id + "/one"
        resp = self._sign_request(requests.Request("GET", url))
        s = requests.Session()
        response = s.send(resp, timeout=self.requests_timeout)
        if response.ok:
            result = response.json()
            return result
        raise KYCError(f"Error retrieving user data: {response.json()['description']}")

    def _sign_request(
        self: Self,
        request: requests.Request,
    ) -> requests.PreparedRequest:
        prepared_request = request.prepare()
        now = int(time.time())
        method = request.method.upper()
        path_url = prepared_request.path_url  # includes encoded query params
        # could be None so we use an empty **byte** string here
        body = b"" if prepared_request.body is None else prepared_request.body
        if type(body) is str:
            body = body.encode("utf-8")
        data_to_sign = (
            str(now).encode("utf-8")
            + method.encode("utf-8")
            + path_url.encode("utf-8")
            + body
        )
        data_to_sign = data_to_sign.decode()
        # hmac needs bytes
        signature = sign(
            hmac_key=self.secret_key,
            text=data_to_sign,
            digestmod="sha256",
        )
        prepared_request.headers["X-App-Token"] = self.app_token
        prepared_request.headers["X-App-Access-Ts"] = str(now)
        prepared_request.headers["X-App-Access-Sig"] = signature
        return prepared_request
