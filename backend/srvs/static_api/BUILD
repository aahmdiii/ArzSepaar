files(
    name="files",
    sources=["**/*"],
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/static",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
    dependencies=[
        "backend/srvs/gateway/gateway",
        ":files",
    ],
)

docker_image(
    name="github",
    repository="ghcr.io/xeptan/zion-static",
    dependencies=[
        "backend/srvs/gateway/gateway",
        ":files",
    ],
)
