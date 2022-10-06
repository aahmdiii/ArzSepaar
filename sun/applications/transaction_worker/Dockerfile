FROM python:3.10-slim-bullseye

COPY sun.applications.transaction_worker/run.pex /bin

EXPOSE 80

ENTRYPOINT ["/bin/run.pex"]
