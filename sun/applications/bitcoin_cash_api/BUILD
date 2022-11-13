python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "3rdparty:reqs#uvicorn",
        "sun/infrastructures/blockchains/bitcoin_cash",
        "sun/interfaces/rest",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/bitcoin-cash-api",
)
