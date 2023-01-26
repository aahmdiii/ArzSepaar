python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "sun/libs/log",
        "sun/adapters/gateway",
        "sun/adapters/blockchain",
        "sun/adapters/transporter",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/extractor",
)
