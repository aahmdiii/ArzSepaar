python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "backend/libs/log",
        "backend/adapters/gateway",
        "backend/adapters/blockchain",
        "backend/adapters/transporter",
        "backend/adapters/binance_api",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="docker",
    repository="registry.digitalocean.com/zion-registry/withdrawer",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
