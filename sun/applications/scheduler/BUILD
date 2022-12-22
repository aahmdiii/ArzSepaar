python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "3rdparty:reqs#celery",
        "sun/infrastructures/networks/http",
        "sun/interfaces/log",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/scheduler",
)
