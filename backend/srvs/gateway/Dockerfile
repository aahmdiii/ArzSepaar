FROM python:3.10-slim-bullseye

COPY backend/srvs/gateway/gateway/frontend/static /var/www/html/static

COPY backend.srvs.gateway/manage.pex /bin

CMD [ "/bin/manage.pex", "runserver", "0:80", "--noreload" ]
