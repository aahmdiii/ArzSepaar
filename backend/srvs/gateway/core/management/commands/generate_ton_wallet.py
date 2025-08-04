from django.core.management import (
    BaseCommand,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Network, Wallet,
)
import api.gen.pb.ton_pb2_grpc as ton_grpc
import api.gen.pb.ton_pb2 as ton_pb
import grpc
from google.protobuf.empty_pb2 import Empty

from backend.srvs.gateway.core.settings import TON_GRPC_URL


class Command(BaseCommand):
    help = "Generate wallets for specified network"

    def add_arguments(self: Self, parser):
        parser.add_argument(
            "-n",
            "--number",
            type=int,
            help="Number of record to be generated",
            default=100,
        )

    def handle(self: Self, *args, **kwargs):
        ton_grpc_channel = grpc.insecure_channel(TON_GRPC_URL)
        stub = ton_grpc.TonAPIServiceStub(ton_grpc_channel)

        network_name = "Ton"
        number = kwargs["number"]
        network: Network = Network.objects.get(name=network_name)

        # Delete all old wallets
        Wallet.objects.filter(
            network=network,
            version__isnull=True,
            read_at__isnull=True
        ).delete()


        # Create new wallets
        for i in range(number):
            response = stub.CreateWallet(Empty())
            wallet = Wallet.objects.create(
                private_key=response.private_key,
                address=response.address,
                network=network,
                version=5,
            )
            wallet.save()



        self.stdout.write(
            f"Added {number} wallet for network: "
            f"[{network.name}] with id [{network.id}]",
        )
