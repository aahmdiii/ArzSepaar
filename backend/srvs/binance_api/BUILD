python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "//:poetry#uvicorn",
        "//:poetry#binance-connector",
        "backend/libs/rest",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/binance-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)

docker_image(
    name="github",
    repository="ghcr.io/xeptan/zion-binance-api",
)
