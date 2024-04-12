python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "//:poetry#uvicorn",
        "backend/clients/gateway",
        "backend/clients/crystal",
        "backend/libs/rest",
        "backend/types",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/crystal-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
