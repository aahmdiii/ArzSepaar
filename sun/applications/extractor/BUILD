python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "sun/interfaces/log",
        "sun/infrastructures/microservices/gateway",
        "sun/infrastructures/microservices/blockchain",
        "sun/infrastructures/microservices/transaction_worker",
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
