python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "backend/libs/log",
        "backend/clients/blockchain",
        "backend/clients/gateway",
        "backend/libs/rabbit",
        "backend/libs/redis",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/detector",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)

docker_image(
    name="github",
    repository="ghcr.io/xeptan/zion-detector",
)
