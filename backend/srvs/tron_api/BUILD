python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "3rdparty:reqs#setuptools",
        "3rdparty:reqs#uvicorn",
        "backend/libs/rest",
        "backend/libs/blockchains/tron",
        "backend/types",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="registry.digitalocean.com/zion-registry/trx-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
