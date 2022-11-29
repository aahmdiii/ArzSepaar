python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "sun/entities",
        "sun/infrastructures/microservices/blockchain",
        "sun/infrastructures/microservices/gateway",
        "sun/infrastructures/queue/rabbit",
        "sun/interfaces/log",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/transporter",
)
