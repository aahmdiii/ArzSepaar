from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)


class AddressClient:
    def __init__(
        self: Self,
        api_url: str,
    ) -> None:
        self.rest = Rest(base_url=api_url)

    def validate(self: Self, address: str, coin: str) -> bool:
        try:
            self.rest.post(
                url="/validate",
                data={
                    "address": address,
                    "symbol": coin,
                },
            )
            return True
        except HTTPError as e:
            if e.errno == 400:
                return False
            raise e
