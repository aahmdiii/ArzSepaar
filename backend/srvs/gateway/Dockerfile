FROM python:3.13.3-alpine

RUN apk add uv build-base gmp-dev python3-dev musl-dev linux-headers


COPY pyproject.toml /
COPY uv.lock /
ENV UV_PROJECT_ENVIRONMENT="/usr/local"
RUN uv sync --locked --all-extras



COPY backend/srvs/gateway /backend/srvs/gateway
COPY backend/clients /backend/clients
COPY backend/libs /backend/libs
COPY backend/types /backend/types
COPY api/gen/pb /api/gen/pb


ENV PYTHONPATH="/"

CMD [ "python","/backend/srvs/gateway/manage.py", "runserver", "0:80", "--noreload"]
