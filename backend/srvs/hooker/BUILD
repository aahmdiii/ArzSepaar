python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "//:poetry#nest-asyncio",
        "backend/libs/log",
        "backend/libs/networks/http",
        "backend/libs/rabbit",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/hooker",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
