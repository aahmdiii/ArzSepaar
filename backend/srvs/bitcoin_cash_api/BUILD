python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#environs",
        "3rdparty:reqs#uvicorn",
        "backend/libs/blockchains/bitcoin_cash",
        "backend/libs/rest",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="registry.digitalocean.com/zion-registry/bch-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
