from django.core.management.base import BaseCommand

from backend.libs.cipher import Cipher


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self) -> None:
        super().__init__()

    def add_arguments(self, parser):
        # Optional argument
        parser.add_argument(
            "-s",
            "--secret",
            type=str,
            help="Private key as base64",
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
        secret = kwargs["secret"]
        data = kwargs["data"]

        cipher = Cipher(private_key=secret)
        deciphered_data = cipher._decrypt(data)

        self.stdout.write(f"Deciphered Data:\n{deciphered_data}")
