import base64
import hashlib
import hmac
from environs import Env
import argparse
from cryptography.hazmat.primitives import (
    hashes,
    serialization,
)
from cryptography.hazmat.primitives.asymmetric import (
    padding,
)
from cryptography.hazmat.primitives.asymmetric.types import (
    PrivateKeyTypes,
    PublicKeyTypes,
)

env = Env()
env.read_env()
parser = argparse.ArgumentParser()


_PREFIX = "ENCRYPTED"
_SEPARATOR = ":"


class NoPrefixFound(Exception):
    pass


def _get_private_key(private_key_pem: str) -> PrivateKeyTypes:
    private_key_bytes = base64.b64decode(private_key_pem)

    if b"OPENSSH" in private_key_bytes:
        private_key = serialization.load_ssh_private_key(
            private_key_bytes,
            password=None,
        )
    else:
        private_key = serialization.load_pem_private_key(
            private_key_bytes,
            password=None,
        )

    return private_key


def _get_public_key(private_key_pem: str) -> PublicKeyTypes:
    private_key = _get_private_key(private_key_pem)
    public_key = private_key.public_key()

    return public_key


def _encrypt(private_key_pem: str, text: str) -> str:
    public_key = _get_public_key(private_key_pem)
    text_bytes = text.encode()

    encrypted_text_bytes = public_key.encrypt(
        text_bytes,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )

    return base64.b64encode(encrypted_text_bytes).decode()


def encrypt(private_key_pem: str, text: str) -> str:
    encrypted_text = _encrypt(private_key_pem, text)

    return f"{_PREFIX}{_SEPARATOR}{encrypted_text}"


def _decrypt(private_key_pem: str, encrypted_text: str) -> str:
    private_key = _get_private_key(private_key_pem)
    encrypted_text_bytes = base64.b64decode(encrypted_text)

    text_bytes = private_key.decrypt(
        encrypted_text_bytes,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )

    return text_bytes.decode()


def decrypt(private_key_pem: str, encrypted_text: str) -> str:
    encrypted_text_parts = encrypted_text.split(_SEPARATOR)
    if len(encrypted_text_parts) != 2:
        raise NoPrefixFound("No prefix detected")

    encrypted_text_without_prefix = encrypted_text_parts[1]

    return _decrypt(private_key_pem, encrypted_text_without_prefix)


def sign(text: str, hmac_key: str, digestmod: str = "sha1") -> str:
    hmac_key_bytes = hmac_key.encode("utf-8")
    text_bytes = text.encode("utf-8")

    if digestmod == "sha256":
        hmac_obj = hmac.new(hmac_key_bytes, text_bytes, hashlib.sha256)
    else:
        hmac_obj = hmac.new(hmac_key_bytes, text_bytes, hashlib.sha1)

    return hmac_obj.hexdigest()


def verify(hmac_key: str, text: str, provided_hmac: str) -> bool:
    hmac_key_bytes = hmac_key.encode()
    provided_hmac_bytes = provided_hmac.encode()
    text_bytes = text.encode()

    hmac_obj = hmac.new(hmac_key_bytes, text_bytes, hashlib.sha1)
    calculated_hmac = hmac_obj.hexdigest().encode("utf-8")

    equal = hmac.compare_digest(provided_hmac_bytes, calculated_hmac)

    return equal


if __name__ == "__main__":
    encryption_secret = env.str("ENCRYPTION_SECRET")

    parser.add_argument("--hash", help="hash")
    args = parser.parse_args()

    encrypted_key = args.hash
    if encrypted_key:
        pkey = decrypt(encryption_secret, encrypted_key)
        print(pkey)
    else:
        print("No hash has been provided")
