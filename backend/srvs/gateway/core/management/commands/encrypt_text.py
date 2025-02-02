from backend.libs import (
    cipher,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.management.commands._shared import (
    DecryptEncryptCommand,
)


class Command(DecryptEncryptCommand):
    help = "Encrypt text"

    def handle(self: Self, *args, **kwargs):
        private_key = kwargs["private_key"]
        text = kwargs["text"]

        encrypted_text = cipher.encrypt(private_key, text)

        self.stdout.write(f"Encrypted text:\n{encrypted_text}")
