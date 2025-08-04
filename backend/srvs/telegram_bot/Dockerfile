FROM python:3.13.3-alpine

RUN apk add uv build-base gmp-dev python3-dev musl-dev linux-headers

COPY pyproject.toml /
COPY uv.lock /
ENV UV_PROJECT_ENVIRONMENT="/usr/local"
RUN uv sync --locked --all-extras

COPY backend/srvs/telegram_bot /backend/srvs/telegram_bot
COPY backend/clients /backend/clients
COPY backend/libs /backend/libs
COPY backend/types /backend/types

ENV PYTHONPATH="/"

CMD [ "python","/backend/srvs/telegram_bot/__main__.py"]
