# Nginx runtime images and release checks

The shared frontend Dockerfile covers checkout, merchant, support and embeds.
`static-api` uses its own Debian runtime. Both runtimes are pinned to official
nginx 1.30.6 images and immutable manifest digests; update the version, digests and
`EXPECTED_VERSION` in `scripts/ci/nginx_smoke.py` together when upgrading.

The static runtime now uses Debian Trixie. There is no official nginx
`1.30.6-bookworm` image. Its application-specific nginx configuration and custom
404/50x pages are retained. No Python/Node runtime or application dependency
upgrade is included.

## Security headers

`nginx/nginx.conf.template` sets HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`,
`X-Frame-Options`, an enforced `Content-Security-Policy: frame-ancestors ...` and the full
CSP policy. All headers use `always`, so they are also sent on 404/405/5xx.

`add_header_inherit merge;` is set in `server`. Without it, `location /` (which defines
`Cache-Control`) drops every server-level `add_header`, and the SPA responses had no
security headers. See
https://nginx.org/en/docs/http/ngx_http_headers_module.html#add_header_inherit
(needs nginx >= 1.29.3; the runtime image is 1.30.6).

| Variable | Default | Source |
|---|---|---|
| `CSP_HEADER` | `Content-Security-Policy-Report-Only` | Dockerfile `ARG`/`ENV`; helm env may override |
| `CSP_FRAME_ANCESTORS` | `'none'` | Dockerfile `ARG`/`ENV`; embeds build uses `*` (`moon.yml`) |
| `CSP_CONNECT_SRC` | `VITE_BASE_URL VITE_AUTH VITE_SUPPORT_ENDPOINT VITE_CHECKOUT_ANALYTICS_URL` (empty in the `runtime` target) | Dockerfile `production` stage, from build args |

The other policy sources (`SCRIPT_SRC`, `STYLE_SRC`, `CONNECT_SRC`, ...) still come from helm.

Enforce (phase 2, one app at a time): build with `--build-arg CSP_HEADER=Content-Security-Policy`.
Rollback without a rebuild: set `CSP_HEADER=Content-Security-Policy-Report-Only` in the helm env.
Emergency relaxation of framing: set `CSP_FRAME_ANCESTORS` in the helm env.

At container start `nginx/docker-entrypoint.d/15-validate-csp-env.sh` (copied to
`/docker-entrypoint.d/`; the official entrypoint runs scripts there in sorted order, before
`20-envsubst-on-templates.sh`, under `set -e`) validates the values substituted into the
template. `CSP_HEADER` must be `Content-Security-Policy` or
`Content-Security-Policy-Report-Only`; `CSP_FRAME_ANCESTORS`, `CSP_CONNECT_SRC`,
`FRAME_OPTIONS` and the helm `*_SRC` variables must not contain `"`, `;`, `$`, `{`, `}`,
`\` or line breaks. On violation it prints the variable name (not the value) and exits 1,
so the pod does not start rather than serving a broken or injected policy.

The smoke test checks, on `GET /`, a JS asset, an SPA deep link and `POST /` (405): HSTS,
`nosniff`, `Referrer-Policy`, `Permissions-Policy`, enforced `frame-ancestors`
(`--expect-frame-ancestors`, default `'none'`), the full policy in the header named by
`--expect-csp-header` with `object-src 'none'` and no `'unsafe-inline'`/`'unsafe-eval'` in
`script-src`, and optionally a URL in `connect-src` (`--expect-connect`). The parsing is
the pure function `check_security_headers`, covered by unit tests without docker.

## Pull requests: no secrets or publishing

The `Nginx runtime smoke tests` workflow builds the `runtime` Dockerfile targets.
BuildKit skips the Node application build and the private gateway/collectstatic
stage. Synthetic public assets are mounted for HTTP tests. This does not test
frontend compilation or require DigitalOcean/Vault credentials.

Run locally from the repository root:

```sh
python3 -m unittest discover -s scripts/ci -p 'test_nginx_smoke.py' -v
docker build --target runtime -f frontend/Dockerfile -t arzsepaar-nginx-ci:frontend .
python3 scripts/ci/nginx_smoke.py arzsepaar-nginx-ci:frontend --kind frontend --runtime-only
docker build --target runtime -f backend/srvs/static_api/Dockerfile -t arzsepaar-nginx-ci:static .
python3 scripts/ci/nginx_smoke.py arzsepaar-nginx-ci:static --kind static --runtime-only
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
python3 scripts/ci/nginx_smoke.py registry.digitalocean.com/arzsepaar-registry/checkout-frontend:YOUR_TAG --kind frontend
python3 scripts/ci/nginx_smoke.py registry.digitalocean.com/arzsepaar-registry/static-api:YOUR_TAG --kind static
```

Deploy only a reviewed release built after merging the fix. Keep the external
image-updater pause until the release images have passed these checks; this PR
does not silently change that operational setting.
