FROM python:3.10-slim-bullseye

RUN apt update && apt install nginx -y && \
    rm -rf /var/lib/apt/lists

COPY backend/srvs/gateway/gateway/frontend/static /var/www/html/static

COPY backend.srvs.gateway/manage.pex /bin

CMD ["/bin/manage.pex","runserver","0:8080","--noreload"]
