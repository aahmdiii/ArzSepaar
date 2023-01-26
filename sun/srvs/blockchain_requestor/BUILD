python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "sun/types",
        "sun/adapters/blockchain",
        "sun/libs/rabbit",
        "sun/libs/log",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/blockchain-requestor",
)
