python_sources(
    name="lib",
    dependencies=[
        "3rdparty:reqs#django",
        "3rdparty:reqs#django-cors-headers",
        "3rdparty:reqs#djangorestframework",
        "3rdparty:reqs#django-filter",
        "3rdparty:reqs#drf-yasg",
        "3rdparty:reqs#environs",
        "3rdparty:reqs#setuptools",
        "3rdparty:reqs#psycopg2-binary",
        "3rdparty:reqs#cachetools",
        "3rdparty:reqs#django-recaptcha",
        "sun/applications/gateway/gateway",
        "sun/infrastructures/microservices/binance_api",
    ],
)

pex_binary(
    name="manage",
    entry_point="manage.py",
    restartable=True,
)

docker_image(
    name="docker",
    repository="ghcr.io/solarina/gateway",
)
