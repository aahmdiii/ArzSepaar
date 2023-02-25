python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "backend/libs/log",
        "backend/adapters/gateway",
        "backend/adapters/blockchain",
        "backend/adapters/transporter",
        "backend/adapters/binance_api",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/extractor",
)
