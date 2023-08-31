files(
    name="files",
    sources=["**/*"],
)

docker_image(
    name="digitalocean-dev",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=["dev-latest", "{build_args.CI_IMAGE_TAG_LATEST}"],
    extra_build_args=[
        "REACT_APP_API_PUBLIC_URL=https://dev-zion-public-api.devastation.ru/",
        "REACT_APP_API_URL=https://dev-zion-api.devastation.ru/",
        "REACT_APP_CHECKOUT=https://dev-zion-checkout.devastation.ru/",
        "REACT_APP_AUTH=https://dev-zion-auth.devastation.ru/",
    ],
    dependencies=[
        "//nginx",
        ":files",
    ],
)

docker_image(
    name="digitalocean-stage",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=["stage-latest", "{build_args.CI_IMAGE_TAG_LATEST}"],
    extra_build_args=[
        "REACT_APP_API_PUBLIC_URL=https://stage-zion-public-api.devastation.ru/",
        "REACT_APP_API_URL=https://stage-zion-api.devastation.ru/",
        "REACT_APP_CHECKOUT=https://stage-zion-checkout.devastation.ru/",
        "REACT_APP_AUTH=https://stage-zion-auth.devastation.ru/",
    ],
    dependencies=[
        "//nginx",
        ":files",
    ],
)

docker_image(
    name="digitalocean-prod",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=["latest", "{build_args.CI_IMAGE_TAG_LATEST}"],
    extra_build_args=[
        "REACT_APP_API_PUBLIC_URL=https://public-api.zion.ae/",
        "REACT_APP_API_URL=https://api.zion.ae/",
        "REACT_APP_CHECKOUT=https://checkout.zion.ae/",
        "REACT_APP_AUTH=https://auth.zion.ae/",
    ],
    dependencies=[
        "//nginx",
        ":files",
    ],
)