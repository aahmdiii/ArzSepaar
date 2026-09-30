#!/usr/bin/env python3
"""Check an nginx image before pushing it; no application secrets are needed."""

import argparse
from contextlib import contextmanager
from html.parser import HTMLParser
import http.client
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import time
from urllib.parse import quote, urlsplit


EXPECTED_VERSION = "1.30.6"
ROOT = Path(__file__).resolve().parents[2]
FIXTURE_MARKER = "arzsepaar-ci-application"
TEMPLATE_ENV = {
    "FRAME_OPTIONS": "SAMEORIGIN",
    **{name: "https://ci.invalid" for name in (
        "STYLE_SRC", "IMAGE_SRC", "CONNECT_SRC", "SCRIPT_SRC",
        "MEDIA_SRC", "FONT_SRC", "FRAME_SRC",
    )},
}
# Headers every frontend response must carry (lower-case names).
REQUIRED_HEADERS = ("strict-transport-security", "x-content-type-options", "referrer-policy", "permissions-policy")
ENFORCED_CSP = "content-security-policy"
DEFAULT_CSP_HEADER = "Content-Security-Policy-Report-Only"


def command(*args):
    return subprocess.check_output(args, text=True, stderr=subprocess.STDOUT)


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def check_body(body):
    require(b"welcome to nginx" not in body.lower(), "Vendor welcome page, not the application")


def check_version(output):
    match = re.search(r"\bnginx/([0-9]+\.[0-9]+\.[0-9]+)\b", output)
    require(match is not None and match.group(1) == EXPECTED_VERSION, f"Expected nginx {EXPECTED_VERSION}")


class Scripts(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and attrs.get("src"):
            path = urlsplit(attrs["src"]).path
            # Fetch only from the container, never from an external script URL.
            if path.endswith(".js"):
                self.paths.append("/" + path.lstrip("/"))


def script_paths(body):
    check_body(body)
    parser = Scripts()
    parser.feed(body.decode("utf-8", errors="replace"))
    require(parser.paths, "Application index has no JavaScript asset")
    return parser.paths


def request(port, path, method="GET", with_headers=False):
    """Return (status, content_type, body); with_headers adds {lower-cased name: [values]}."""
    connection = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        connection.request(method, path, headers={"Host": "ci.arzsepaar.invalid"})
        response = connection.getresponse()
        result = (response.status, response.getheader("Content-Type", ""), response.read())
        if with_headers:
            collected = {}
            for name, value in response.getheaders():
                collected.setdefault(name.lower(), []).append(value)
            return result + (collected,)
        return result
    finally:
        connection.close()


def fixture(directory, kind):
    directory.chmod(0o755)
    if kind == "frontend":
        (directory / "assets").mkdir(mode=0o755)
        (directory / "index.html").write_text(
            f'<!doctype html><title>{FIXTURE_MARKER}</title>'
            '<script src="/assets/ci-smoke.js"></script>\n'
        )
        (directory / "assets/ci-smoke.js").write_text("/* arzsepaar-ci-javascript */\n")
    else:
        (directory / "ci-smoke.css").write_text("/* arzsepaar-ci-static */\n")
        for name in ("404.html", "50x.html"):
            shutil.copyfile(ROOT / "backend/srvs/static_api" / name, directory / name)
    for path in directory.rglob("*"):
        # Directories need the x bit; umask 0077 would leave assets/ unreadable for nginx workers.
        path.chmod(0o755 if path.is_dir() else 0o644)


@contextmanager
def running_image(image, webroot=None):
    args = ["docker", "run", "--detach", "--publish", "127.0.0.1::80"]
    for name, value in TEMPLATE_ENV.items():
        args.extend(["--env", f"{name}={value}"])
    if webroot is not None:
        args.extend(["--mount", f"type=bind,src={webroot},dst=/usr/share/nginx/html,readonly"])
    process = subprocess.run(args + [image], check=True, text=True, capture_output=True)
    container = process.stdout.strip()
    require(re.fullmatch(r"[0-9a-f]{64}", container), "Invalid test container ID")
    try:
        address = command("docker", "port", container, "80/tcp").strip()
        require(address.startswith("127.0.0.1:"), "Test port is not loopback-only")
        port = int(address.rsplit(":", 1)[1])
        for _ in range(40):
            try:
                request(port, "/")
                break
            except (OSError, http.client.HTTPException):
                require(command("docker", "inspect", "--format", "{{.State.Running}}", container).strip() == "true", "nginx test container stopped")
                time.sleep(0.25)
        else:
            raise RuntimeError("nginx did not become reachable")
        command("docker", "exec", container, "nginx", "-t")
        version = command("docker", "exec", container, "nginx", "-v")
        check_version(version)
        command("docker", "exec", container, "sh", "-ec", "test ! -e /etc/nginx/conf.d/default.conf")
        yield container, port
    finally:
        # This exact container was created above; never remove other CI containers.
        subprocess.run(["docker", "rm", "--force", container], check=True, stdout=subprocess.DEVNULL)


def directives(policy):
    """Parse a CSP string into {directive: [sources]}."""
    result = {}
    for part in policy.split(";"):
        tokens = part.split()
        if tokens:
            result.setdefault(tokens[0].lower(), tokens[1:])
    return result



# "any" is accepted as an alias for "*" so task runners never have to pass a bare
# glob character: moon re-joins parsed arguments for the shell, and an unquoted "*"
# expands to the repository listing (seen on the v2.0.30b1 stage build).
FRAME_ANCESTORS_ALIASES = {"any": "*"}


def frame_ancestors_value(raw):
    """Resolve the CLI/test spelling of an expected frame-ancestors value."""
    return FRAME_ANCESTORS_ALIASES.get(raw.strip().lower(), raw)

def check_security_headers(headers, where="response", frame_ancestors="'none'", csp_header=DEFAULT_CSP_HEADER, connect=None):
    """Validate security headers; raises RuntimeError on failure.

    headers maps a name (any case) to a string or a list of strings: nginx sends
    several Content-Security-Policy headers in phase 2 and none may be dropped.
    """
    normalized = {}
    for name, value in headers.items():
        values = [value] if isinstance(value, str) else list(value)
        normalized.setdefault(name.lower(), []).extend(values)
    for name in REQUIRED_HEADERS:
        require(any(normalized.get(name, [])), f"{where}: missing header {name}")
    require(normalized["x-content-type-options"][0].strip().lower() == "nosniff", f"{where}: X-Content-Type-Options is not nosniff")
    enforced = normalized.get(ENFORCED_CSP, [])
    require(enforced, f"{where}: missing enforced Content-Security-Policy")
    frame_ancestors = frame_ancestors_value(frame_ancestors)
    expected = [item.lower() for item in frame_ancestors.split()]
    found = [[item.lower() for item in directives(policy).get("frame-ancestors", [])] for policy in enforced]
    require(expected in found, f"{where}: frame-ancestors is not {frame_ancestors}")
    candidates = [directives(policy) for policy in normalized.get(csp_header.lower(), [])]
    require(candidates, f"{where}: missing full policy header {csp_header}")
    full = [policy for policy in candidates if "script-src" in policy]
    require(full, f"{where}: missing full policy with script-src in {csp_header}")
    policy = full[0]
    require([item.lower() for item in policy.get("object-src", [])] == ["'none'"], f"{where}: object-src is not 'none'")
    for directive in ("script-src", "script-src-elem"):
        for source in policy.get(directive, []):
            require(source.lower() not in ("'unsafe-inline'", "'unsafe-eval'"), f"{where}: {directive} allows {source}")
    if connect is not None:
        require(connect.strip(), "--expect-connect must not be empty")
        require(connect.rstrip("/") in [item.rstrip("/") for item in policy.get("connect-src", [])], f"{where}: connect-src has no {connect}")


def check_frontend(port, frame_ancestors="'none'", csp_header=DEFAULT_CSP_HEADER, connect=None):
    def verify(where, headers):
        check_security_headers(headers, where, frame_ancestors, csp_header, connect)

    status, _, index, headers = request(port, "/", with_headers=True)
    require(status == 200, f"Application index returned {status}")
    verify("GET /", headers)
    paths = script_paths(index)
    status, content_type, asset, headers = request(port, quote(paths[0], safe="/%:@-._~"), with_headers=True)
    verify("GET asset", headers)
    require(status == 200 and asset and asset != index, "JavaScript asset is missing or replaced by the SPA index")
    check_body(asset)
    require("javascript" in content_type.lower() and b"<html" not in asset[:200].lower(), "Asset is not JavaScript")
    status, _, fallback, headers = request(port, "/__nginx_ci_deep_link__", with_headers=True)
    require(status == 200 and fallback == index, "SPA deep-link fallback changed")
    verify("GET deep-link", headers)
    status, _, _, headers = request(port, "/", method="POST", with_headers=True)
    require(status == 405, f"POST / returned {status}, not 405")
    verify("POST /", headers)


def check_static(container, port):
    files = command("docker", "exec", container, "find", "/usr/share/nginx/html", "-type", "f").splitlines()
    paths = [path.removeprefix("/usr/share/nginx/html") for path in files if path.endswith((".css", ".js"))]
    require(paths, "Image has no Django/static JavaScript or CSS assets")
    status, content_type, asset = request(port, quote(paths[0], safe="/%:@-._~"))
    require(status == 200 and asset, "Static asset is missing")
    check_body(asset)
    require("text/html" not in content_type.lower(), "Static asset is an HTML error page")
    status, _, missing = request(port, "/__nginx_ci_missing_asset__")
    require(status == 404, f"Missing static file returned {status}, not 404")
    expected = subprocess.check_output(["docker", "exec", container, "cat", "/usr/share/nginx/html/404.html"])
    require(missing == expected, "Custom static 404 page changed")
    check_body(missing)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image")
    parser.add_argument("--kind", choices=("frontend", "static"), required=True)
    parser.add_argument("--runtime-only", action="store_true", help="Use synthetic public assets to test a Dockerfile runtime target without private build dependencies")
    parser.add_argument("--expect-frame-ancestors", default="'none'", help="Expected enforced frame-ancestors value; 'any' means *")
    parser.add_argument("--expect-csp-header", default=DEFAULT_CSP_HEADER, help="Header name carrying the full policy")
    parser.add_argument("--expect-connect", help="URL that must be present in connect-src of the full policy")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="arzsepaar-nginx-smoke-") as temporary:
        webroot = Path(temporary) if args.runtime_only else None
        if webroot:
            fixture(webroot, args.kind)
        with running_image(args.image, webroot) as (container, port):
            if args.kind == "frontend":
                check_frontend(port, args.expect_frame_ancestors, args.expect_csp_header, args.expect_connect)
            else:
                check_static(container, port)
    print(json.dumps({"image": args.image, "kind": args.kind, "nginx": EXPECTED_VERSION, "runtime_only": args.runtime_only, "result": "passed"}))


if __name__ == "__main__":
    main()
