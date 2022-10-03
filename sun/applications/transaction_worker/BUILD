python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "sun/infrastructures/queues/transactions",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/transaction-worker",
)
