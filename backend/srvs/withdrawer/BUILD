python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "backend/libs/log",
        "backend/clients/gateway",
        "backend/clients/blockchain",
        "backend/clients/transporter",
        "backend/clients/binance",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/withdrawer",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
