FROM python:3.10-slim-bullseye

RUN apt -y update
RUN apt -y upgrade
RUN apt -y install python3-psycopg2

COPY sun.srvs.gateway/manage.pex /bin

EXPOSE 80

CMD /bin/manage.pex migrate; /bin/manage.pex runserver 0:80 --noreload
