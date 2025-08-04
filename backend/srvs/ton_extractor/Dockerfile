FROM python:3.13.3-alpine

RUN apk add uv build-base gmp-dev python3-dev musl-dev linux-headers

COPY pyproject.toml /
COPY uv.lock /
ENV UV_PROJECT_ENVIRONMENT="/usr/local"
RUN uv sync --locked --all-extras

COPY backend/srvs/ton_extractor /backend/srvs/ton_extractor
COPY backend/clients /backend/clients
COPY backend/libs /backend/libs
COPY backend/types /backend/types

ENV PYTHONPATH="/"

CMD [ "python","/backend/srvs/ton_extractor/__main__.py"]
