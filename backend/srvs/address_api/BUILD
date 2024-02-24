files(
    name="files",
    sources=["**/*"],
)

docker_image(
    name="address-api",
    repository="registry.digitalocean.com/zion-registry/address-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
    dependencies=[
        ":files",
    ],
)
