python_requirements(
    name="reqs",
)

python_sources(
    name="lib",
    dependencies=[
        "sun/libs/server",
        "sun/repos/tron",
        "sun/entities",
        ":reqs",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/tron-api",
)
