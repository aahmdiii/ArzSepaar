FROM python:3.10-slim-bullseye

COPY sun.applications.gateway/manage.pex /bin

EXPOSE 80

CMD /bin/manage.pex migrate
CMD /bin/manage.pex runserver 0:80 --noreload
