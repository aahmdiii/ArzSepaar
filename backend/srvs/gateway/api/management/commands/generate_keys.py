from django.core.management.base import BaseCommand

from backend.libs.cipher import Cipher


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self) -> None:
        super().__init__()

    def handle(self, *args, **kwargs):
        key = Cipher.keygen()

        self.stdout.write(key["private_key"])
        self.stdout.write(f"Base64 Private key:\n{key['private_key_base64']}")
        self.stdout.write(key["public_key"])
        self.stdout.write(f"Base64 Public key:\n{key['public_key_base64']}")
