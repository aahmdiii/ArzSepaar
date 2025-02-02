from base64 import (
    b64encode,
)

from requests.exceptions import (
    JSONDecodeError,
)

from backend.libs.networks.rest import (
    Rest,
)


class ProstorSendMessageError(Exception):
    pass


class ProstorAdapter:
    def __init__(self, username: str, password: str, api_url: str) -> None:
        base64token = b64encode(f"{username}:{password}".encode()).decode()
        basic_token = f"Basic {base64token}"

        self.rest = Rest(
            base_url=api_url,
            headers={"Authorization": basic_token},
        )

    def send(self, body: str, to: str) -> None:
        params = {
            "phone": to,
            "text": body,
            "sender": "ZionPayment",
        }
        try:
            self.rest.get(url="messages/v2/send/", params=params)
        except JSONDecodeError:
            pass
        except Exception:
            raise ProstorSendMessageError(f"Unable to send message to {to}.")

        return
