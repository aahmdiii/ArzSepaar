files(
    name="files",
    sources=["**/*"],
)

docker_image(
    name="digitalocean-dev",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=["dev-latest"],
    extra_build_args=["REACT_APP_API_URL=https://dev-zion-api.devastation.ru/"],
    dependencies=[
        "//nginx",
        ":files",
    ],
)

docker_image(
    name="digitalocean-stage",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=["stage-latest"],
    extra_build_args=["REACT_APP_API_URL=https://stage-zion-api.devastation.ru/"],
    dependencies=[
        "//nginx",
        ":files",
    ],
)

docker_image(
    name="digitalocean-prod",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=["latest"],
    extra_build_args=["REACT_APP_API_URL=https://api.zion.ae"],
    dependencies=[
        "//nginx",
        ":files",
    ],
)