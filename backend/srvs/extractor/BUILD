python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "backend/libs/log",
        "backend/clients/gateway",
        "backend/clients/blockchain",
        "backend/libs/rabbit",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/extractor",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)

docker_image(
    name="github",
    repository="ghcr.io/xeptan/zion-extractor",
)
