# sun

create a virtualenv and install dependencies:

```shell
python -m venv venvs/bitcoin_api
venvs/bitcoin_api/bin/python -m pip install -r sun/srvs/bitcoin_api/requirements.txt
venvs/bitcoin_api/bin/python -m pip install -r sun/libs/bitcoin/requirements.txt
```

build and run a service:

```shell
./pants run sun/srvs/bitcoin_api:run
```

build docker image:

```shell
./pants package sun/srvs/bitcoin_api:docker
```

run a container:

```shell
docker run --rm -p 80:80 --env-file .env --name bitcoin-api ghcr.io/solarina/bitcoin-api
```

publish image:

```shell
./pants publish sun/srvs/bitcoin_api:docker
```
