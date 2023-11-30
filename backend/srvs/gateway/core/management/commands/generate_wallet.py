from django.core.management import (
    BaseCommand,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Network,
)


class Command(BaseCommand):
    help = "Generate wallets for specified network"

    def add_arguments(self: Self, parser):
        parser.add_argument(
            "-net",
            "--network",
            type=str,
            help="Network name",
        )
        parser.add_argument(
            "-n",
            "--number",
            type=int,
            help="Number of record to be generated",
            default=10,
        )

    def handle(self: Self, *args, **kwargs):
        network_name = kwargs["network"]
        number = kwargs["number"]

        network: Network = Network.objects.get(name=network_name)

        network.generate_wallet(number)
        self.stdout.write(
            f"Added {number} wallet for network: "
            f"[{network.name}] with id [{network.id}]",
        )
