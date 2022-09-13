python_requirements(
    name="reqs",
)

python_sources(
    name="lib",
    dependencies=[
        ":reqs",
        "sun/srvs/gateway/gateway",
        "sun/srvs/gateway/templates",
    ],
)

pex_binary(
    name="manage",
    entry_point="manage.py",
    restartable=True,
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/gateway",
)
