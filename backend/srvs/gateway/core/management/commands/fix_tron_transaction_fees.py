from datetime import (
    timedelta,
)
from time import (
    sleep,
)

from backend.clients.blockchain import (
    BlockchainClient,
)
from django.core.management import (
    BaseCommand,
)
from django.utils import (
    timezone,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Transaction,
)
from backend.srvs.gateway.core.settings import (
    TRON_API_URL,
)

tron_client: BlockchainClient = BlockchainClient(
    api_url=TRON_API_URL,
)


class Command(BaseCommand):
    help = "Fix tron transaction fees"

    def add_arguments(self: Self, parser):
        parser.add_argument(
            "-d",
            "--days",
            type=int,
            help="Number of last days to filter transaction",
        )

    def handle(self: Self, *args, **kwargs):
        days = kwargs["days"]

        transactions = Transaction.objects.filter(
            transaction_request__currency__name="USDTTRC20",
        ).order_by("created_at")

        if days:
            time = timezone.now() - timedelta(days=days)
            transactions.filter(
                created_at__gte=time,
            )

        for transaction in transactions:
            resp = tron_client.get_transaction(tx_hash=transaction.transaction_hash)
            if resp:
                tx_data = resp[0]

                transaction.fee = tx_data["fee"]
                transaction.save()

            sleep(15)
