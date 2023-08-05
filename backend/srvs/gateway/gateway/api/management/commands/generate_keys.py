import base64

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self) -> None:
        super().__init__()

    def add_arguments(self, parser):
        # Optional argument
        parser.add_argument(
            "-l",
            "--length",
            type=int,
            help="Key length",
            default=2048,
        )

    def show_multiline_string(self, inp):
        prv_strings = inp.split("\n")
        self.stdout.write("\n\n")
        for string in prv_strings:
            self.stdout.write(string)

    def handle(self, *args, **kwargs):
        length = kwargs["length"]

        # Generate RSA keys
        private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=length,
        )

        pem = private_key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.TraditionalOpenSSL,
            encryption_algorithm=serialization.NoEncryption(),
        )

        self.show_multiline_string(pem.decode())

        base64_encoded = base64.b64encode(pem)
        base64_encoded_private_key = base64_encoded.decode()
        self.stdout.write(f"Base64 Private key:\n{base64_encoded_private_key}")

        pem = private_key.public_key().public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo,
        )
        self.show_multiline_string(pem.decode())

        base64_encoded = base64.b64encode(pem)
        base64_encoded_private_key = base64_encoded.decode()
        self.stdout.write(f"Base64 Public key:\n{base64_encoded_private_key}")
