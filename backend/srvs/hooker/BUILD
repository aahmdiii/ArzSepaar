python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "backend/libs/log",
        "backend/libs/networks/http",
        "backend/libs/rabbit",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/hooker",
)
