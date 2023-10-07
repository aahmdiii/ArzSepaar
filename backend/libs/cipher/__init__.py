import base64
import hashlib
import hmac

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.asymmetric.types import (
    PrivateKeyTypes,
    PublicKeyTypes,
)

PREFIX = "ENCRYPTED"


class Cipher:
    private_key: PrivateKeyTypes
    public_key: PublicKeyTypes

    def __init__(self, private_key: str = None, public_key: str = None) -> None:
        if private_key:
            private_key_bytes = base64.b64decode(private_key)
            self.private_key = serialization.load_pem_private_key(
                private_key_bytes,
                password=None,
            )
            self.public_key = self.private_key.public_key()
        elif public_key:
            public_key_bytes = base64.b64decode(public_key)
            self.public_key = serialization.load_pem_public_key(public_key_bytes)
        else:
            # TODO: We need a custom exception here
            raise Exception("both private key and public key are empty")

    def _encrypt(self, plain_text: str) -> str:
        plain_text_bytes = plain_text.encode()
        encrypted_text_bytes = self.public_key.encrypt(
            plain_text_bytes,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None,
            ),
        )
        return base64.b64encode(encrypted_text_bytes).decode()

    def encrypt(self, plain_text: str) -> str:
        encrypted_text = self._encrypt(plain_text)
        return f"{PREFIX} {encrypted_text}"

    def _decrypt(self, encrypted_text: str) -> str:
        if not hasattr(self, "private_key"):
            # TODO: We need a custom exception here
            raise Exception("private key not found")

        encrypted_text_bytes = base64.b64decode(encrypted_text)
        try:
            plain_text_bytes = self.private_key.decrypt(
                encrypted_text_bytes,
                padding.OAEP(
                    mgf=padding.MGF1(algorithm=hashes.SHA256()),
                    algorithm=hashes.SHA256(),
                    label=None,
                ),
            )
        # TODO: Too Broad Catching
        except Exception:
            # TODO: We need a custom exception here
            raise Exception("Invalid encrypted private key entered")

        return plain_text_bytes.decode()

    def decrypt(self, encrypted_text: str) -> str:
        encrypted_text_parts = encrypted_text.split(" ")
        if len(encrypted_text_parts) != 2:
            # TODO: We should use a custom exception
            raise Exception("Invalid encrypted private key entered")

        encrypted_text_without_prefix = encrypted_text_parts[1]

        return self._decrypt(encrypted_text_without_prefix)

    @staticmethod
    def sign(data: str, hmac_key: str) -> str:
        hmac_key_bytes = hmac_key.encode("utf-8")
        data_bytes = data.encode("utf-8")

        hmac_obj = hmac.new(hmac_key_bytes, data_bytes, hashlib.sha1)

        return hmac_obj.hexdigest()

    @staticmethod
    def verify(hmac_key: str, data: str, provided_hmac: str) -> bool:
        hmac_key_bytes = hmac_key.encode()
        provided_hmac_bytes = provided_hmac.encode()
        data_bytes = data.encode()

        hmac_obj = hmac.new(hmac_key_bytes, data_bytes, hashlib.sha1)
        calculated_hmac = hmac_obj.hexdigest().encode("utf-8")

        equal = hmac.compare_digest(provided_hmac_bytes, calculated_hmac)

        return equal
