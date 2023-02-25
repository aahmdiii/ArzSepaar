FROM python:3.10-slim-bullseye

COPY backend.srvs.gateway/manage.pex /bin

EXPOSE 80

CMD /bin/manage.pex migrate; /bin/manage.pex runserver 0:80 --noreload
