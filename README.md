# Zion: A New Generation Digital Bank

In this project, we are combining
[microservices](https://en.wikipedia.org/wiki/Microservices) architecture with
the [monorepo](https://en.wikipedia.org/wiki/Monorepo) pattern. That is, we have
all the microservices and frontend code in this repository.

We utilize [Pants](https://www.pantsbuild.org) to develop both frontend and
backend code, and you can always use
[Docker Compose](https://docs.docker.com/compose) to run everything.

## Build and Run

You can simply build everything with a single Pants command:

```shell
pants build ::
```

after Pants build everything you can then run the whole system with one docker
command:

```shell
docker compose up
```
