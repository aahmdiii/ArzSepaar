# syntax=docker/dockerfile:1
FROM node:20.10-alpine3.18 as BUILD

# install dependencies
WORKDIR /code
COPY frontend-monorepo/package.json /code/
RUN npm i

# copy codes
COPY frontend-monorepo /code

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

# copy build files from previous stage
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
ARG APP_NAME
COPY --from=BUILD /code/dist/apps/$APP_NAME /usr/share/nginx/html
