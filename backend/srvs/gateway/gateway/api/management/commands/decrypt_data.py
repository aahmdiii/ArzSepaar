import base64

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import padding
from django.core.management.base import BaseCommand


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

        private_key = base64.b64decode(secret)
        private_key = serialization.load_pem_private_key(private_key, password=None)

        decoded_data = base64.b64decode(data)
        deciphered_data = private_key.decrypt(
            decoded_data,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None,
            ),
        )
        deciphered_data = deciphered_data.decode()
        self.stdout.write(f"Deciphered Data:\n{deciphered_data}")
