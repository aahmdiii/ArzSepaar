from twilio.base.exceptions import (
    TwilioRestException,
)
from twilio.rest import (
    Client,
)


class TwilioSendMessageError(Exception):
    pass


class TwilioAdapter:
    account_sid: str
    auth_token: str
    phone_number: str
    client: Client

    def __init__(self, account_sid: str, auth_token: str, phone_number: str) -> None:
        self.account_sid = account_sid
        self.auth_token = auth_token
        self.phone_number = phone_number

        self.client = Client(account_sid, auth_token)

    def send(self, body: str, to: str) -> str:
        try:
            message = self.client.messages.create(
                from_=self.phone_number,
                body=body,
                to=to,
            )
        except TwilioRestException:
            raise TwilioSendMessageError(f"Unable to send message to {to}.")

        return message.sid
