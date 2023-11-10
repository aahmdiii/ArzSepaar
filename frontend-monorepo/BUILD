files(
    name="files",
    sources=["**/*"],
)

docker_image(
    name="merchant-digitalocean-dev",
    repository="registry.digitalocean.com/zion-registry/merchant-frontend",
    image_tags=[
        "dev-latest",
        "dev-{build_args.CI_IMAGE_TAG}",
    ],
    extra_build_args=[
        "VITE_BASE_URL=https://dev-zion-api.devastation.ru/",
        "VITE_APP_AUTH=https://dev-zion-auth.devastation.ru/",
        "VITE_APP_CHECKOUT=https://checkout.zion.ae/invoice/",
        "APP_NAME=merchant",
    ],
    dependencies=[
        "//nginx",
        ":files",
    ],
)


docker_image(
    name="support-digitalocean-dev",
    repository="registry.digitalocean.com/zion-registry/support-frontend",
    image_tags=[
        "dev-latest",
        "dev-{build_args.CI_IMAGE_TAG}",
    ],
    extra_build_args=[
        "VITE_BASE_URL=https://dev-zion-support-api.devastation.ru/",
        "VITE_APP_AUTH=https://dev-zion-auth.devastation.ru/",
        "APP_NAME=support",
    ],
    dependencies=[
        "//nginx",
        ":files",
    ],
)



docker_image(
    name="checkout-digitalocean-dev",
    repository="registry.digitalocean.com/zion-registry/checkout-frontend",
    image_tags=[
        "dev-latest",
        "dev-{build_args.CI_IMAGE_TAG}",
    ],
    extra_build_args=[
        "VITE_BASE_URL=https://checkout.zion.ae/invoice/",
        "VITE_APP_AUTH=https://dev-zion-auth.devastation.ru/",
        "APP_NAME=checkout",
    ],
    dependencies=[
        "//nginx",
        ":files",
    ],
)
