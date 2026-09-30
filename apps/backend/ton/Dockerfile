FROM alpine:3.20

COPY bin/app /bin/app

COPY db/migrations/*.sql /migrations/

CMD [ "/bin/app" ]
