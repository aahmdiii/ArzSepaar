# Nginx runtime images and release checks

The shared frontend Dockerfile covers checkout, merchant, support and embeds.
`static-api` uses its own Debian runtime. Both runtimes are pinned to official
nginx 1.30.6 images and immutable manifest digests; update the version, digests and
`EXPECTED_VERSION` in `scripts/ci/nginx_smoke.py` together when upgrading.

The static runtime now uses Debian Trixie. There is no official nginx
`1.30.6-bookworm` image. Its application-specific nginx configuration and custom
404/50x pages are retained. No Python/Node runtime or application dependency
upgrade is included.

## Pull requests: no secrets or publishing

The `Nginx runtime smoke tests` workflow builds the `runtime` Dockerfile targets.
BuildKit skips the Node application build and the private gateway/collectstatic
stage. Synthetic public assets are mounted for HTTP tests. This does not test
frontend compilation or require DigitalOcean/Vault credentials.

Run locally from the repository root:

```sh
python3 -m unittest discover -s scripts/ci -p 'test_nginx_smoke.py' -v
docker build --target runtime -f frontend/Dockerfile -t zion-nginx-ci:frontend .
python3 scripts/ci/nginx_smoke.py zion-nginx-ci:frontend --kind frontend --runtime-only
docker build --target runtime -f backend/srvs/static_api/Dockerfile -t zion-nginx-ci:static .
python3 scripts/ci/nginx_smoke.py zion-nginx-ci:static --kind static --runtime-only
```

## Releases: check actual application assets before push

The existing dev/stage tag and production release triggers stay unchanged.
The Moon publish targets for all five nginx images now depend on smoke tests of
the complete image, after its existing application build and before either tag
is pushed. The previously missing embeds build/publish target is included in the
frontend aggregate. No tag, release or production deployment is created by this
PR itself.

The tests check:

- The pinned nginx version, successful configuration validation, and removal of
  the unwanted vendor `conf.d/default.conf`.
- A real frontend HTML index, a real JavaScript asset with the correct MIME type,
  and the same index for an SPA deep link. HTTP 200 alone is not sufficient:
  `Welcome to nginx` is explicitly rejected.
- A real Django/static CSS or JavaScript asset and the original custom 404 page
  with HTTP 404 for a missing asset.

Only temporary containers are started; their HTTP ports bind to loopback and
their IDs are removed in a `finally` block. Production services, DNS, ArgoCD and
image-updater settings are not changed by these checks.

Example checks for complete images already built by the release workflow:

```sh
python3 scripts/ci/nginx_smoke.py registry.digitalocean.com/zion-registry/checkout-frontend:YOUR_TAG --kind frontend
python3 scripts/ci/nginx_smoke.py registry.digitalocean.com/zion-registry/static-api:YOUR_TAG --kind static
```

Deploy only a reviewed release built after merging the fix. Keep the external
image-updater pause until the release images have passed these checks; this PR
does not silently change that operational setting.
