# syntax=docker/dockerfile:1
FROM node:20.10-alpine3.18 as BUILD

# install dependencies
WORKDIR /code
COPY frontend/package.json /code/
RUN npm i

# copy codes
COPY frontend /code

# set environment variables
ARG PUBLIC_URL
ARG VITE_BASE_URL
ARG VITE_AUTH_KEY
ARG VITE_CHECKOUT
ARG VITE_AUTH
ARG VITE_MERCHANT
ARG VITE_LANDING
ARG APP_NAME
ARG VITE_SWAGGER

# build the project
RUN npm run build-$APP_NAME


FROM nginx:1.25-alpine3.18

# remove default nginx index page
RUN rm -rf /etc/nginx/conf.d/default.conf /usr/share/nginx/html/*

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/404.html /usr/share/nginx/html/
COPY nginx/50x.html /usr/share/nginx/html/

# copy build files from previous stage
ARG APP_NAME
COPY --from=BUILD /code/dist/apps/$APP_NAME /usr/share/nginx/html
