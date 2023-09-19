python_sources(
    name="lib",
    dependencies=[
        "//:poetry#environs",
        "//:poetry#setuptools",
        "//:poetry#uvicorn",
        "backend/libs/rest",
        "backend/libs/cipher",
        "backend/libs/blockchains/ethereum",
        "backend/libs/blockchains/bitcoin",
        "backend/libs/blockchains/bitcoin_cash",
        "backend/libs/blockchains/tron",
        "backend/libs/blockchains/xrp",
        "backend/libs/blockchains/zcash",
        "backend/types",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)

docker_image(
    name="digitalocean",
    repository="registry.digitalocean.com/zion-registry/blockchain-api",
    image_tags=["{build_args.CI_IMAGE_TAG}","{build_args.CI_IMAGE_TAG_LATEST}"],
)
