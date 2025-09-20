# Zion: A New Generation Digital Bank

[![Go Version](https://img.shields.io/badge/Go-1.24.5-blue.svg)](https://golang.org/doc/devel/release.html)
[![Build Status](https://img.shields.io/github/actions/workflow/status/BacktickGroup/zion/ci.yml?branch=main)](https://github.com/BacktickGroup/zion/actions)
[![Go Report Card](https://goreportcard.com/badge/github.com/BacktickGroup/zion)](https://goreportcard.com/report/github.com/BacktickGroup/zion)
[![GitHub Issues](https://img.shields.io/github/issues/BacktickGroup/zion)](https://github.com/BacktickGroup/zion/issues)
[![GitHub Pull Requests](https://img.shields.io/github/issues-pr/BacktickGroup/zion)](https://github.com/BacktickGroup/zion/pulls)
[![GitHub Forks](https://img.shields.io/github/forks/BacktickGroup/zion?style=social)](https://github.com/BacktickGroup/zion/network/members)
[![Latest Release](https://img.shields.io/github/v/release/BacktickGroup/zion)](https://github.com/BacktickGroup/zion/releases/latest)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/BacktickGroup/zion/graphs/commit-activity)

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
export CI_IMAGE_TAG_LATEST=loc && export CI_IMAGE_TAG=loc
pants package ::
```

after Pants build everything you can then run the whole system with one docker
command:

```shell
docker compose up
```

## Documents and Designs

- [UI Designs v3](https://www.figma.com/file/H5owDP6Vb1wMKonVZp0daY/user-account?node-id=0-1)
- [UI Designs v2](https://xd.adobe.com/view/a67df9e1-1e46-4127-a2bc-160da3efda51-f32e)
- [UI Designs v1](https://xd.adobe.com/view/18f4cbb3-07d7-4e8a-822f-235b3a10e47f-4da7)
- [Support Panel Designs](https://www.figma.com/file/NEK3E9GqUI4G0s0LR77AbM)
- [Landing page designs](https://www.figma.com/file/lO27oDEsNxAzXu9ntfiV8O)
- [Email designs](https://www.figma.com/file/H5owDP6Vb1wMKonVZp0daY/user-account?node-id=258-209)
- [FAQ documents](https://docs.google.com/document/d/1gtmvh8iiRicr86B_JUqyl2UtN6nPifTC9llDFqK8HbM)
- [Icons](https://heroicons.com)
- [Miro](https://miro.com/app/board/uXjVMbLxY9k=)
- [Admin v1 (Russian)](https://solargroup.notion.site/v1-b7de206a101849febb2635a2c75c7461)
- [Admin v1 (English)](https://solargroup.notion.site/v1-ENGLISH-57d7b5190dcf42d78d7dd91d09f9595e)
- [Money Movement](https://miro.com/app/board/uXjVMH_fxmU=/)
- [Presentation 1](https://docs.google.com/presentation/d/1DtffsFszfExi9IsTgPLMWLxYIfI23TqV4PBhTDmjWtY)
- [Presentation 2](https://docs.google.com/presentation/d/168uvAqazICjW8OnEi5qIK6xFch_IJtWwZ-Vpj1Y0sgw)
- [New Domain](https://zionpayment.com)

## Links

|       Name       | Environment |    Server    | URL                                                 |
|:----------------:|:-----------:|:------------:|-----------------------------------------------------|
|     website      | production  |  kubernetes  | https://zionpayment.com/                            |
|       argo       | production  |  kubernetes  | https://zion-argo.devastation.ru/                   |
|     grafana      | production  |  kubernetes  | https://zion-grafana.devastation.ru/                |
|      admin       | production  |  kubernetes  | https://zion-admin.devastation.ru/                  |
|      rabbit      | production  |  kubernetes  | https://zion-rabbitmq-admin.devastation.ru/         |
|     website      |    stage    |  kubernetes  | https://stage-zion.devastation.ru/                  |
|      admin       |    stage    |  kubernetes  | https://stage-zion-admin.devastation.ru/            |
|      rabbit      |    stage    |  kubernetes  | https://zion-rabbitmq-admin-stage.devastation.ru/   |
|     landing      | development | 158.160.5.44 | https://dev-zion.devastation.ru/                    |
|       auth       | development | 158.160.5.44 | https://dev-zion-auth.devastation.ru/               |
|      admin       | development | 158.160.5.44 | https://dev-zion-admin.devastation.ru/              |
|  merchant panel  | development | 158.160.5.44 | https://dev-zion-merchant.devastation.ru/           |
|   merchant api   | development | 158.160.5.44 | https://dev-zion-api.devastation.ru/                |
| merchant swagger | development | 158.160.5.44 | https://dev-zion-api.devastation.ru/swagger/        |
|  merchant redoc  | development | 158.160.5.44 | https://dev-zion-api.devastation.ru/redoc/          |
|    public api    | development | 158.160.5.44 | https://dev-zion-public-api.devastation.ru/         |
|  public swagger  | development | 158.160.5.44 | https://dev-zion-public-api.devastation.ru/swagger/ |
|   public redoc   | development | 158.160.5.44 | https://dev-zion-public-api.devastation.ru/redoc/   |
|      static      | development | 158.160.5.44 | https://dev-zion-static.devastation.ru/             |
|  provider panel  | development | 158.160.5.44 | https://dev-zion-provider-panel.devastation.ru/     |
|   provider api   | development | 158.160.5.44 | https://dev-zion-provider-api.devastation.ru/       |

# Encrypt and decrypt

Generate a new private key:

```shell
ssh-keygen -t rsa -b 4096 -C "keymaster@zionpayment.com"
```

encode to base64:

```shell
base64 -w 0 ~/.ssh/id_rsa
```
