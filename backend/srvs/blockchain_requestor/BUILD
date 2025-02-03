python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "//:poetry#nest-asyncio",
        "backend/types",
        "backend/clients/blockchain",
        "backend/libs/rabbit",
        "backend/libs/log",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/blockchain-requestor",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
