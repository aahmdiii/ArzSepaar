import base64

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from django.core.management.base import BaseCommand

from backend.srvs.gateway.gateway.api.models import Payment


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

    def handle(self, *args, **kwargs):
        public = kwargs["public"]

        public_key = base64.b64decode(public)
        public_key = serialization.load_pem_public_key(public_key)

        payment: Payment
        successful_encryption_count = 0
        all_payments = Payment.objects.order_by("-created_at").all()
        for idx, payment in enumerate(all_payments):
            if "ENCRYPTED" in payment.private_key:
                self.stdout.write(
                    f"{idx + 1}/{len(all_payments)} - Skipped private key encryption for Payment:[{payment.id}]",
                )
                continue

            private_key_encoded = payment.private_key.encode()
            private_key_encrypted = public_key.encrypt(
                private_key_encoded,
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None,
                ),
            )
            payment.private_key = f"ENCRYPTED {base64.b64encode(private_key_encrypted).decode()}"
            payment.save()
            self.stdout.write(f"{idx + 1}/{len(all_payments)} - Encrypted private key for Payment:[{payment.id}]")
            successful_encryption_count += 1

        self.stdout.write(f"{successful_encryption_count} Payment private keys have been encrypted.")
