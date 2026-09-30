import hmac
import ipaddress
import logging
import secrets
import time
from functools import (
    lru_cache,
)

from django.conf import (
    settings,
)
from rest_framework.exceptions import (
    AuthenticationFailed,
)
from rest_framework.fields import (
    CharField,
)
from rest_framework.serializers import (
    ModelSerializer,
)
from typing_extensions import (
    Self,
)


class ModelWithPasswordSerializer(ModelSerializer):
    password: CharField = CharField(
        max_length=128,
        required=True,
        write_only=True,
    )

    def _check_password(self: Self, validated_data):
        password = validated_data.get("password")
        user = self.context["request"].user
        is_valid = user.check_password(password)
        if not is_valid:
            raise AuthenticationFailed(detail="wrong password")

    def create(self: Self, validated_data):
        self._check_password(validated_data)
        del validated_data["password"]
        validated_data["owner"] = self.context["request"].user
        return super().create(validated_data)

    def update(self: Self, instance, validated_data):
        self._check_password(validated_data)
        return super().update(instance, validated_data)


def random_reference():
    return secrets.token_hex(5)


def random_hmac_secret():
    return secrets.token_hex(16)


def human_readable_operation_ids(result, generator, request, public):
    # your modifications to the schema in parameter result

    for path, sch in result["paths"].items():
        for method, value in sch.items():
            operation_id = value["operationId"]
            result["paths"][path][method]["operationId"] = " ".join(
                [word.capitalize() for word in operation_id.split("_")],
            )

    return result


CLIENT_IP_MODE_LEGACY = "legacy"
CLIENT_IP_MODE_SHADOW = "shadow"
CLIENT_IP_MODE_ENFORCE = "enforce"
CLIENT_IP_MODES = (CLIENT_IP_MODE_LEGACY, CLIENT_IP_MODE_SHADOW, CLIENT_IP_MODE_ENFORCE)

# Always trusted, whatever TRUSTED_PROXY_CIDRS says: the istio sidecar talks to
# the app from 127.0.0.6, and dropping loopback would make it every request's
# "client".
LOOPBACK_CIDRS = ("127.0.0.0/8", "::1/128")
# Defaults for client_ip(); settings may override them (see gateway/settings.py).
DEFAULT_TRUSTED_PROXY_CIDRS = (
    "10.0.0.0/8",
    "172.16.0.0/12",
    "192.168.0.0/16",
    "fc00::/7",
)
# https://www.cloudflare.com/ips/ (2026-10-31)
DEFAULT_CLOUDFLARE_IP_CIDRS = (
    "173.245.48.0/20",
    "103.21.244.0/22",
    "103.22.200.0/22",
    "103.31.4.0/22",
    "141.101.64.0/18",
    "108.162.192.0/18",
    "190.93.240.0/20",
    "188.114.96.0/20",
    "197.234.240.0/22",
    "198.41.128.0/17",
    "162.158.0.0/15",
    "104.16.0.0/13",
    "104.24.0.0/14",
    "172.64.0.0/13",
    "131.0.72.0/22",
    "2400:cb00::/32",
    "2606:4700::/32",
    "2803:f800::/32",
    "2405:b500::/32",
    "2405:8100::/32",
    "2a06:98c0::/29",
    "2c0f:f248::/32",
)
# Proxy / NAT address space that is never a visitor of a public site: provider
# NAT (RFC 6598), private and link-local ranges. Used by soft_client_ip() when
# such a hop is not in the trusted ranges (a proxy we were not told about).
NON_CLIENT_CIDRS = (
    "100.64.0.0/10",
    "10.0.0.0/8",
    "172.16.0.0/12",
    "192.168.0.0/16",
    "169.254.0.0/16",
    "fc00::/7",
    "fe80::/10",
)
LOG_CHAIN_MAX_LENGTH = 512
STALE_CLOUDFLARE_WARNING_INTERVAL = 60  # seconds

logger = logging.getLogger(__name__)
_stale_cloudflare_warning = {"last": 0.0}


@lru_cache(maxsize=8)
def _networks(cidrs: tuple) -> tuple:
    return tuple(ipaddress.ip_network(cidr.strip(), strict=False) for cidr in cidrs)


def _trusted_networks() -> tuple:
    return _networks(
        LOOPBACK_CIDRS
        + tuple(
            getattr(settings, "TRUSTED_PROXY_CIDRS", None)
            or DEFAULT_TRUSTED_PROXY_CIDRS,
        )
        + tuple(getattr(settings, "EXTRA_TRUSTED_PROXY_CIDRS", None) or ()),
    )


def _cloudflare_networks() -> tuple:
    return _networks(
        tuple(
            getattr(settings, "CLOUDFLARE_IP_CIDRS", None)
            or DEFAULT_CLOUDFLARE_IP_CIDRS,
        ),
    )


def client_ip_mode() -> str:
    mode = getattr(settings, "CLIENT_IP_MODE", CLIENT_IP_MODE_SHADOW)
    return mode if mode in CLIENT_IP_MODES else CLIENT_IP_MODE_SHADOW


def log_chain(value) -> str:
    """Header value for a log line, cut to LOG_CHAIN_MAX_LENGTH characters."""
    text = repr(value)
    if len(text) > LOG_CHAIN_MAX_LENGTH:
        return text[:LOG_CHAIN_MAX_LENGTH] + "...(truncated)"
    return text


def _parse_ip(value):
    """
    Return (address, normalized text) for one X-Forwarded-For element or None.

    Accepts "1.2.3.4", "1.2.3.4:443", "2001:db8::1" and "[2001:db8::1]:443".
    """
    if not value:
        return None
    text = value.strip()
    if text.startswith("["):
        text = text[1:].split("]", 1)[0]
    elif text.count(":") == 1:
        text = text.split(":", 1)[0]
    try:
        address = ipaddress.ip_address(text)
    except ValueError:
        return None
    if getattr(address, "ipv4_mapped", None):
        address = address.ipv4_mapped
    return address, str(address)


def _in_networks(address, networks) -> bool:
    return any(address in network for network in networks)


def _origin_secret():
    """(META key, secret) of the Cloudflare zone proof, or None when not set."""
    secret = getattr(settings, "CF_ORIGIN_SECRET", "") or ""
    header = getattr(settings, "CF_ORIGIN_SECRET_HEADER", "") or ""
    if not secret or not header:
        return None
    return "HTTP_" + header.strip().upper().replace("-", "_"), secret


def _origin_secret_matches(meta, origin_secret) -> bool:
    key, secret = origin_secret
    supplied = meta.get(key) or ""
    return hmac.compare_digest(supplied.encode(), secret.encode())


def _connecting_ip(meta, trusted):
    """Valid CF-Connecting-IP outside our trusted ranges, or None."""
    connecting = _parse_ip(meta.get("HTTP_CF_CONNECTING_IP"))
    if connecting is None or _in_networks(connecting[0], trusted):
        return None
    return connecting


def _warn_stale_cloudflare_list(hop: str, connecting: str, chain: str) -> None:
    # One slot per process: at most one line a minute, whatever the hop.
    now = time.monotonic()
    if now - _stale_cloudflare_warning["last"] < STALE_CLOUDFLARE_WARNING_INTERVAL:
        return
    _stale_cloudflare_warning["last"] = now
    logger.warning(
        "client_ip_cloudflare_list_stale: CF-Connecting-IP=%s is set but the "
        "outermost hop %s is outside CLOUDFLARE_IP_CIDRS (outdated list, or a "
        "forged header on a direct origin hit) x_forwarded_for=%s",
        connecting,
        hop,
        chain,
    )


HOP_INVALID = "invalid"
HOP_INTERNAL = "internal"
HOP_CLOUDFLARE = "cloudflare"
HOP_CLIENT = "client"


def _outermost_hop(meta, trusted, cloudflare):
    """
    Walk "X-Forwarded-For + REMOTE_ADDR" from the right, skipping our proxies.

    Returns (kind, address text): HOP_CLIENT / HOP_CLOUDFLARE for the first hop
    outside the trusted ranges, HOP_INTERNAL with the left-most trusted hop when
    every hop is ours, HOP_INVALID (text None) at an unparseable element.
    """
    forwarded = meta.get("HTTP_X_FORWARDED_FOR") or ""
    chain = [item for item in forwarded.split(",") if item.strip()]
    chain.append(meta.get("REMOTE_ADDR") or "")

    leftmost_trusted = None
    for index in range(len(chain) - 1, -1, -1):
        parsed = _parse_ip(chain[index])
        if parsed is None:
            return HOP_INVALID, None
        address, text = parsed
        if _in_networks(address, trusted):
            leftmost_trusted = text
            continue
        if _in_networks(address, cloudflare):
            return HOP_CLOUDFLARE, text
        return HOP_CLIENT, text

    return HOP_INTERNAL, leftmost_trusted


def client_ip(request):
    """
    Return the address of the client that opened the connection, or None.

    With CF_ORIGIN_SECRET configured, the secret header (set by our zone's
    Transform Rule, or by a trusted forwarder) is the only proof that counts:
    match -> CF-Connecting-IP; no match -> None, whatever the chain looks like.
    That holds even when the load balancer hides the real peer (SNAT).

    Without the secret, X-Forwarded-For is walked from the right (only its
    right side can be trusted; the left side is whatever the client sent):

    - hops inside loopback + TRUSTED_PROXY_CIDRS + EXTRA_TRUSTED_PROXY_CIDRS
      (sidecar, ingress, nodes, an explicitly trusted forwarder) are skipped;
    - the first other hop is the peer of our outermost proxy. If it is a
      Cloudflare address, the client is CF-Connecting-IP, which Cloudflare
      overwrites (Authenticated Origin Pulls must keep other Cloudflare
      accounts out); otherwise that hop itself is the client.

    A missing, unparseable or trusted CF-Connecting-IP where one is needed, or
    an unparseable chain element, gives None, so IP gates fail closed.
    """
    meta = request.META
    trusted = _trusted_networks()

    origin_secret = _origin_secret()
    if origin_secret is not None:
        if not _origin_secret_matches(meta, origin_secret):
            return None
        connecting = _connecting_ip(meta, trusted)
        return connecting[1] if connecting is not None else None

    kind, text = _outermost_hop(meta, trusted, _cloudflare_networks())
    if kind == HOP_CLOUDFLARE:
        connecting = _connecting_ip(meta, trusted)
        return connecting[1] if connecting is not None else None
    if kind == HOP_CLIENT:
        header = meta.get("HTTP_CF_CONNECTING_IP")
        connecting = _parse_ip(header)
        if header and (connecting is None or connecting[1] != text):
            _warn_stale_cloudflare_list(
                text,
                log_chain(header),
                log_chain(meta.get("HTTP_X_FORWARDED_FOR")),
            )
    return text


def soft_client_ip(request):  # noqa: PLR0911
    """
    Client address for rate-limit keys and audit fields, or None.

    Never lets an unauthenticated CF-Connecting-IP pick the key (a direct origin
    hit could otherwise get a fresh bucket per request), and never collapses
    every visitor into one value when the chain only shows our own or a
    provider-NAT address:

    1. origin secret configured and matched -> valid CF-Connecting-IP;
    2. the outermost hop is an outside, non-Cloudflare address -> that hop,
       even if CF-Connecting-IP says otherwise (except NON_CLIENT_CIDRS, see 4);
    3. the outermost hop is Cloudflare -> CF-Connecting-IP when no secret is
       configured (Authenticated Origin Pulls vouches for it, as for the
       gates), else the Cloudflare hop itself;
    4. the hop is ours (all hops trusted) or in NON_CLIENT_CIDRS (100.64/10,
       an untrusted private range) -> CF-Connecting-IP when no secret is
       configured; else that hop (NON_CLIENT_CIDRS) or None (all ours);
    otherwise None and the caller keeps its legacy key.
    """
    meta = request.META
    trusted = _trusted_networks()
    connecting = _connecting_ip(meta, trusted)
    connecting_text = connecting[1] if connecting is not None else None

    origin_secret = _origin_secret()
    if (
        origin_secret is not None
        and connecting_text is not None
        and _origin_secret_matches(meta, origin_secret)
    ):
        return connecting_text
    unproven_header_ok = origin_secret is None

    kind, text = _outermost_hop(meta, trusted, _cloudflare_networks())
    if kind == HOP_CLIENT:
        # A provider-NAT / private hop (100.64/10, or a private range left out
        # of TRUSTED_PROXY_CIDRS) is a proxy we do not know, not a visitor.
        behind_unknown_proxy = _in_networks(
            ipaddress.ip_address(text),
            _networks(NON_CLIENT_CIDRS),
        )
        if behind_unknown_proxy and unproven_header_ok and connecting_text:
            return connecting_text
        return text
    if kind == HOP_CLOUDFLARE:
        if unproven_header_ok:
            return connecting_text
        return text
    if kind == HOP_INTERNAL and unproven_header_ok:
        return connecting_text
    return None


def _allowlist_network(entry):
    network = ipaddress.ip_network(str(entry).strip(), strict=False)
    if network.version == 6 and network.prefixlen == 128:  # noqa: PLR2004
        mapped = network.network_address.ipv4_mapped
        if mapped is not None:
            return ipaddress.ip_network(f"{mapped}/32")
    return network


def ip_in_allowlist(address: str, entries) -> bool:
    """
    Whether address matches one of entries: exact IPs or CIDR networks.

    Entries that are neither are skipped with a warning (no string-prefix
    matching: "1.2.3.4" must not admit "1.2.3.40"). An IPv4-mapped IPv6 entry
    ("::ffff:1.2.3.4") matches its IPv4 address, as client addresses are
    unwrapped the same way.
    """
    parsed = _parse_ip(address)
    if parsed is None:
        return False
    for entry in entries or ():
        try:
            network = _allowlist_network(entry)
        except ValueError:
            logger.warning("ip allowlist entry is not an IP or CIDR: %r", entry)
            continue
        if parsed[0].version == network.version and parsed[0] in network:
            return True
    return False
