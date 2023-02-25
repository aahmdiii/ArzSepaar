python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "backend/types",
        "backend/adapters/gateway",
        "backend/libs/rabbit",
        "backend/libs/log",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/gateway-requestor",
)
