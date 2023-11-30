from django.core.management import (
    BaseCommand,
)
from typing_extensions import (
    Self,
)


class DecryptEncryptCommand(BaseCommand):
    def add_arguments(self: Self, parser):
        parser.add_argument(
            "-p",
            "--private-key",
            type=str,
            help="Private key as base64",
            required=True,
        )

        parser.add_argument(
            "-t",
            "--text",
            type=str,
            help="Text to be encrypted",
            required=True,
        )


class GenerateCommand(BaseCommand):
    def add_arguments(self: Self, parser):
        parser.add_argument(
            "-s",
            "--shop",
            type=str,
            help="Shop name",
        )
        parser.add_argument(
            "-n",
            "--number",
            type=int,
            help="Number of record to be generated",
            default=10,
        )
