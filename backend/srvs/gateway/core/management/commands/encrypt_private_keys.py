from backend.libs.cipher import (
    encrypt,
)
from django.core.management.base import (
    BaseCommand,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Wallet,
)


class Command(BaseCommand):
    help = "Add random invoices"

    def __init__(self: Self) -> None:
        super().__init__()

    def add_arguments(self: Self, parser):
        parser.add_argument(
            "-p",
            "--private-key",
            type=str,
            help="Private key as base64",
            required=True,
        )

    def handle(self: Self, *args, **kwargs):
        private = kwargs["private_key"]

        wallet: Wallet
        successful_encryption_count = 0
        all_wallets = Wallet.objects.order_by("-created_at").all()
        for idx, wallet in enumerate(all_wallets):
            if "ENCRYPTED" in wallet.private_key:
                self.stdout.write(
                    f"{idx + 1}/{len(all_wallets)} - "
                    f"Skipped private key encryption for Payment:[{wallet.id}]",
                )
                continue

            wallet.private_key = encrypt(private, wallet.private_key)
            wallet.save()
            self.stdout.write(
                f"{idx + 1}/{len(all_wallets)} - "
                f"Encrypted private key for Payment:[{wallet.id}]",
            )
            successful_encryption_count += 1

        self.stdout.write(
            f"{successful_encryption_count} "
            f"Payment private keys have been encrypted.",
        )
