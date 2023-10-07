from django.core.management import BaseCommand


class DecryptEncryptCommand(BaseCommand):
    def add_arguments(self, parser):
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
