python_requirements(
    name="reqs",
)

python_sources(
    name="lib",
    dependencies=[
        "sun/libs/http",
        "sun/repos/bitcoin",
        "sun/libs/server",
        ":reqs",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/bitcoin-api",
)
