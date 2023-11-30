from typing_extensions import (
    Self,
)

from backend.libs import (
    cipher,
)
from backend.srvs.gateway.core.management.commands._shared import (
    DecryptEncryptCommand,
)


class Command(DecryptEncryptCommand):
    help = "Decrypt text"

    def handle(self: Self, *args, **kwargs):
        private_key = kwargs["private_key"]
        text = kwargs["text"]

        decrypted_text = cipher.decrypt(private_key, text)

        self.stdout.write(f"Decrypted text:\n{decrypted_text}")
