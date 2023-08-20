# syntax=docker/dockerfile:1
FROM node:18.16.0-slim as BUILD

# install dependencies
WORKDIR /code
COPY frontend/package.json /code/
RUN yarn install

# copy codes
COPY frontend /code

ARG REACT_APP_API_PUBLIC_URL
ARG REACT_APP_API_URL
ARG REACT_APP_CHECKOUT
ARG REACT_APP_AUTH

# build the project
RUN yarn run build

FROM nginx:1.24.0-alpine3.17-slim

# remove default nginx index page
RUN rm /etc/nginx/conf.d/default.conf
RUN rm -rf /usr/share/nginx/html/*

COPY nginx/default.conf /etc/nginx/conf.d/default.conf

COPY --from=BUILD /code/build /usr/share/nginx/html
