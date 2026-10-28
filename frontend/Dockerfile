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
# checkout anonymous visit analytics endpoint (empty = disabled)
ARG VITE_CHECKOUT_ANALYTICS_URL

# build the project
RUN yarn run build-$APP_NAME


FROM nginx:1.30.6-alpine@sha256:47928bf67eb62a1863cb08d9ecb52d3e704304ba614eaee17884204677702951 AS runtime

# remove default nginx index page
RUN rm -rf /etc/nginx/conf.d/default.conf /usr/share/nginx/html/*

RUN mkdir -p /etc/nginx/templates/
COPY nginx/nginx.conf.template /etc/nginx/templates/nginx.conf.template
# Fail-closed env validation; the official entrypoint runs it before 20-envsubst-on-templates.sh.
COPY --chmod=0755 nginx/docker-entrypoint.d/15-validate-csp-env.sh /docker-entrypoint.d/15-validate-csp-env.sh

# Security header defaults (see docs/nginx-runtime-ci.md); helm env may override them.
ENV CSP_HEADER=Content-Security-Policy-Report-Only CSP_FRAME_ANCESTORS="'none'" CSP_CONNECT_SRC=""

FROM runtime AS production

# copy build files from previous stage
ARG APP_NAME
# ARG scope is per stage, so the values needed for CSP are declared again here.
ARG CSP_HEADER=Content-Security-Policy-Report-Only
ARG CSP_FRAME_ANCESTORS="'none'"
ARG VITE_BASE_URL VITE_AUTH VITE_SUPPORT_ENDPOINT VITE_CHECKOUT_ANALYTICS_URL
# Empty ARGs only add extra whitespace between CSP sources, which is harmless.
ENV CSP_HEADER=${CSP_HEADER} CSP_FRAME_ANCESTORS=${CSP_FRAME_ANCESTORS} CSP_CONNECT_SRC="${VITE_BASE_URL} ${VITE_AUTH} ${VITE_SUPPORT_ENDPOINT} ${VITE_CHECKOUT_ANALYTICS_URL}"
COPY --from=BUILD /code/dist/frontend/apps/$APP_NAME /usr/share/nginx/html
