files(
    name="files",
    sources=["**/*"],
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/static-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
    dependencies=[
        "backend/srvs/gateway/gateway",
        ":files",
    ],
)
