python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "sun/interfaces/log",
        "sun/infrastructures/microservices/gateway",
        "sun/infrastructures/microservices/blockchain",
        "sun/infrastructures/microservices/transporter",
        "sun/infrastructures/microservices/binance_api",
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
