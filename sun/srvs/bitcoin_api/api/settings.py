import os


def get_or_raise_exception(key: str):
    if os.getenv(key) is None:
        raise Exception(f"Variable [{key}] not set in environment variables!")
    else:
        return os.getenv(key)


api_key = get_or_raise_exception("NOW_NODES_API_KEY")
network = get_or_raise_exception("NETWORK")
witness_type = get_or_raise_exception("WITNESS_TYPE")