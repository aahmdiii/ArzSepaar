python_sources(
    name="lib",
    dependencies=[
        "//:poetry#django",
        "//:poetry#django-cors-headers",
        "//:poetry#djangorestframework",
        "//:poetry#django-filter",
        "//:poetry#drf-spectacular",
        "//:poetry#environs",
        "//:poetry#setuptools",
        "//:poetry#psycopg2-binary",
        "//:poetry#django-recaptcha",
        "//:poetry#django-ipware",
        "//:poetry#django-health-check",
        "//:poetry#psutil",
        "//:poetry#amqp",
        "//:poetry#kombu",
        "//:poetry#cryptography",
        "//:poetry#django-view-table",
        "//:poetry#django-allauth",
        "//:poetry#django-allauth-2fa",
        "//:poetry#django-phonenumber-field",
        "//:poetry#drf-nested-routers",

        "backend/clients/binance",
        "backend/libs/cipher",

        "backend/srvs/gateway/core",
        "backend/srvs/gateway/auth",
        "backend/srvs/gateway/frontend",
        "backend/srvs/gateway/health",
    ],
)

pex_binary(
    name="manage",
    dependencies=[
        ":lib",
    ],
    entry_point="manage.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/gateway",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
    dependencies=["backend/srvs/gateway/frontend/static:module_files",":manage"]
)
