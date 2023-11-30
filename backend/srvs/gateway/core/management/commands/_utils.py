import string
from random import (
    sample,
)


def get_sample_string(length: int):
    chars = string.ascii_uppercase
    chars += string.digits
    if length > len(chars):
        chars = chars * (
            int(length / len(chars))
            if length % len(chars) == 0
            else int(length / len(chars)) + 1
        )

    result = "".join(
        sample(
            chars,
            # without this line it won't create with replacement
            counts=[len(chars) for _ in range(len(chars))],
            k=length,
        ),
    )
    return f"0x{result}"
