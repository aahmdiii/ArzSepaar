# syntax=docker/dockerfile:1
FROM node:20.10-alpine3.18 as BUILD

# install dependencies
WORKDIR /code
COPY package.json /code
RUN yarn install

# copy codes
COPY frontend /code/frontend/
COPY nx.json /code
COPY tsconfig.base.json /code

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
ARG VITE_EMBEDS
# checkout payment page redesign — optional support wiring (safe defaults in code)
ARG VITE_SUPPORT_ENDPOINT
ARG VITE_SUPPORT_TELEGRAM

# build the project
RUN yarn run build-$APP_NAME


FROM nginx:1.25-alpine3.18

# remove default nginx index page
RUN rm -rf /etc/nginx/conf.d/default.conf /usr/share/nginx/html/*

RUN mkdir /etc/nginx/templates/
COPY nginx/nginx.conf.template /etc/nginx/templates/nginx.conf.template

# copy build files from previous stage
ARG APP_NAME
COPY --from=BUILD /code/dist/frontend/apps/$APP_NAME /usr/share/nginx/html
