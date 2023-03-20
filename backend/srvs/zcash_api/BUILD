python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "//:poetry#uvicorn",
        "backend/libs/blockchains/zcash",
        "backend/libs/rest",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="registry.digitalocean.com/zion-registry/zec-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
