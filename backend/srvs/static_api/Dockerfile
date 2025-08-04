ARG CI_IMAGE_TAG_LATEST
FROM registry.digitalocean.com/zion-registry/gateway:$CI_IMAGE_TAG_LATEST as BUILD

ENV DEBUG=false
ENV DISABLE_CSRF=true
ENV DISABLE_WITHDRAW=true
ENV DATABASES_USER=postgres
ENV DATABASES_PASSWORD=postgres
ENV RECAPTCHA_PUBLIC_KEY=xxx
ENV RECAPTCHA_PRIVATE_KEY=xxx
ENV RABBIT_URL=amqp://guest:guest@127.0.0.1:5672/
ENV WITHDRAW_RABBIT_QUEUE=xxx
ENV HOOKER_QUEUE=xxx
ENV COIN_MARKET_CAP_SECRET_KEY=xxx
ENV BINANCE_QUEUE=xxx
ENV TEST_ENVIRONMENT_TOKEN_AUTHENTICATION=xxx
ENV BINANCE_API_URL=xxx
ENV EMAIL_USE_SSL=True
ENV EMAIL_HOST=xxx
ENV EMAIL_HOST_USER=xxx
ENV EMAIL_HOST_PASSWORD=xxx
ENV EMAIL_PORT=123
ENV LIVE_COIN_WATCH_API_KEY=xxx
ENV LIVE_COIN_WATCH_API_URL=xxx
ENV CHECKOUT_SUBSCRIPTION_URL=xxx
ENV FACEBOOK_PIXEL_ID=xxx
ENV GOOGLE_ANALYTICS_GTAG_PROPERTY_ID=xxx
ENV TELEGRAM_BOT_URL=xxxed006006ae78755c9dfbbda2b655b1c359ebead9148982170e47ce03fbba91c70c
# extract static files
RUN /backend/srvs/gateway/manage.py collectstatic --noinput

FROM nginx:1.25-bookworm

# remove default nginx index page
RUN rm -rf /usr/share/nginx/html/*

# compy config file
COPY backend/srvs/static_api/nginx.conf /etc/nginx/nginx.conf

# copy error pages
COPY backend/srvs/static_api/404.html /usr/share/nginx/html/
COPY backend/srvs/static_api/50x.html /usr/share/nginx/html/

# copy Django static files
COPY --from=BUILD /build /usr/share/nginx/html
