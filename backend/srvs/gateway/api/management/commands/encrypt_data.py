from django.core.management.base import BaseCommand

from backend.libs.cipher import Cipher


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self) -> None:
        super().__init__()

    def add_arguments(self, parser):
        # Optional argument
        parser.add_argument(
            "-p",
            "--public",
            type=str,
            help="Public key as base64",
            required=True,
        )

        parser.add_argument(
            "-d",
            "--data",
            type=str,
            help="Data to be encrypted",
            required=True,
        )

    def handle(self, *args, **kwargs):
        public = kwargs["public"]
        data = kwargs["data"]

        cipher = Cipher(public_key=public)
        ciphered_data_encoded = cipher._encrypt(data)

        self.stdout.write(f"Ciphered Data:\n{ciphered_data_encoded}")
