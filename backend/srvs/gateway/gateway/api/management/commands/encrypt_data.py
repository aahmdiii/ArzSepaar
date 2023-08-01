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

        public_key = base64.b64decode(public)
        public_key = serialization.load_pem_public_key(public_key)

        encoded_data = data.encode()
        ciphered_data = public_key.encrypt(
            encoded_data,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None,
            ),
        )
        ciphered_data_encoded = base64.b64encode(ciphered_data).decode()
        self.stdout.write(f"Ciphered Data:\n{ciphered_data_encoded}")
