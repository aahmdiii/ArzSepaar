python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "3rdparty:reqs#setuptools",
        "3rdparty:reqs#uvicorn",
        "backend/libs/rest",
        "backend/libs/blockchains/bsc",
        "backend/types",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/bnb-api",
)
