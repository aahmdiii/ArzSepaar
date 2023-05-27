FROM python:3.10-slim-bullseye as BUILD

# copy codes
COPY backend.srvs.gateway/manage.pex /bin

# extract static files
RUN /bin/manage.pex collectstatic --noinput

FROM nginx:1.24.0-alpine3.17-slim

COPY nginx/nginx.conf /etc/nginx/conf.d/layer.conf

# remove default nginx index page
RUN rm -rf /usr/share/nginx/html/*

# copy Django static files
COPY --from=BUILD /build /usr/share/nginx/html
