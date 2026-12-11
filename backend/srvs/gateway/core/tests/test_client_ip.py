"""
Client IP behind Cloudflare and the cluster proxies.

Addresses: 203.0.113.10 is on the shop / support allowlist, 198.51.100.7 is the
attacker, 162.158.1.1 is a Cloudflare edge, 10.x / 127.0.0.6 are cluster hops.

Run manually (CI does not run Python tests):
    DATABASES_BACKEND=sqlite python backend/srvs/gateway/manage.py test \
        backend.srvs.gateway.core.tests
"""
from types import (
    SimpleNamespace,
)
from typing import (
    ClassVar,
)
from unittest import (
    mock,
)

from django.core.exceptions import (
    ImproperlyConfigured,
)
from django.test import (
    RequestFactory,
    SimpleTestCase,
    override_settings,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway import settings as gateway_settings
from backend.srvs.gateway.auth.adapter import (
    AccountAdapter,
)
from backend.srvs.gateway.core import (
    permissions,
    utils,
)
from backend.srvs.gateway.core.exceptions import (
    InvalidIPException,
)
from backend.srvs.gateway.core.signals import (
    get_client_ip as session_client_ip,
)
from backend.srvs.gateway.core.throttling import (
    ScopedRateThrottle,
)
from backend.srvs.gateway.core.utils import (
    client_ip,
    ip_in_allowlist,
    soft_client_ip,
)

ALLOWED = "203.0.113.10"
ATTACKER = "198.51.100.7"
VISITOR = "192.0.2.55"
CF_EDGE = "162.158.1.1"
CF_WORKER = "2a06:98c0:3600::103"
NODE = "10.110.0.5"
SIDECAR = "127.0.0.6"
BOX = "116.202.86.99"
CGNAT_LB = "100.64.0.1"
MAX_LOG_LINE = 2000
SECRET_HEADER = "X-ArzSepaar-Origin-Auth"  # noqa: S105 (test value)
SECRET = "s3cr3t-from-transform-rule"  # noqa: S105 (test value)

ENFORCE = override_settings(CLIENT_IP_MODE="enforce")
SHADOW = override_settings(CLIENT_IP_MODE="shadow")
LEGACY = override_settings(CLIENT_IP_MODE="legacy")
WITH_SECRET = override_settings(
    CF_ORIGIN_SECRET_HEADER=SECRET_HEADER,
    CF_ORIGIN_SECRET=SECRET,
)


def make_request(
    remote_addr=SIDECAR,
    xff=None,
    cf_connecting_ip=None,
    origin_secret=None,
):
    extra = {"REMOTE_ADDR": remote_addr}
    if xff is not None:
        extra["HTTP_X_FORWARDED_FOR"] = xff
    if cf_connecting_ip is not None:
        extra["HTTP_CF_CONNECTING_IP"] = cf_connecting_ip
    if origin_secret is not None:
        extra["HTTP_X_ARZSEPAAR_ORIGIN_AUTH"] = origin_secret
    return RequestFactory().post("/", **extra)


def spoofed_via_cloudflare(**kwargs):
    # Cloudflare appends the real peer and overwrites CF-Connecting-IP; the
    # ingress appends the Cloudflare edge it accepted the connection from.
    return make_request(
        xff=f"{ALLOWED}, {ATTACKER}, {CF_EDGE}",
        cf_connecting_ip=ATTACKER,
        **kwargs,
    )


def allowed_via_cloudflare(cf_connecting_ip=ALLOWED, **kwargs):
    return make_request(
        xff=f"{ALLOWED}, {CF_EDGE}",
        cf_connecting_ip=cf_connecting_ip,
        **kwargs,
    )


class ClientIPTest(SimpleTestCase):
    def test_no_forwarded_for_uses_remote_addr(self: Self) -> None:
        assert client_ip(make_request(remote_addr=ALLOWED)) == ALLOWED

    def test_internal_caller_without_forwarded_for(self: Self) -> None:
        assert client_ip(make_request(remote_addr=NODE)) == NODE

    def test_direct_public_peer_ignores_forwarded_for(self: Self) -> None:
        request = make_request(remote_addr=ATTACKER, xff=ALLOWED)
        assert client_ip(request) == ATTACKER

    def test_spoofed_left_element_via_cloudflare(self: Self) -> None:
        assert client_ip(spoofed_via_cloudflare()) == ATTACKER

    def test_real_client_via_cloudflare(self: Self) -> None:
        assert client_ip(allowed_via_cloudflare()) == ALLOWED

    def test_cloudflare_without_connecting_ip_header_fails_closed(self: Self) -> None:
        request = make_request(xff=f"{ALLOWED}, {ATTACKER}, {CF_EDGE}")
        assert client_ip(request) is None

    def test_trusted_connecting_ip_fails_closed(self: Self) -> None:
        assert client_ip(allowed_via_cloudflare(cf_connecting_ip=NODE)) is None
        assert client_ip(allowed_via_cloudflare(cf_connecting_ip=SIDECAR)) is None

    @override_settings(EXTRA_TRUSTED_PROXY_CIDRS=[f"{BOX}/32"])
    def test_extra_trusted_connecting_ip_fails_closed(self: Self) -> None:
        assert client_ip(allowed_via_cloudflare(cf_connecting_ip=BOX)) is None

    def test_unparseable_connecting_ip_fails_closed(self: Self) -> None:
        assert client_ip(allowed_via_cloudflare(cf_connecting_ip="junk")) is None

    def test_ingress_does_not_record_cloudflare_edge(self: Self) -> None:
        # e.g. load balancer SNAT: the ingress only sees a node address.
        request = make_request(
            xff=f"{ALLOWED}, {ATTACKER}, {NODE}",
            cf_connecting_ip=ATTACKER,
        )
        assert client_ip(request) == ATTACKER

    def test_known_gap_snat_and_direct_origin_hit(self: Self) -> None:
        # L4 load balancer with SNAT, request straight to the origin: the real
        # peer is lost before the app. Only proxy protocol (or an origin locked
        # to our Cloudflare zone) closes this; the app cannot.
        request = make_request(xff=f"{ALLOWED}, {NODE}")
        assert client_ip(request) == ALLOWED

    def test_origin_hit_directly_with_forged_cloudflare_headers(self: Self) -> None:
        request = make_request(
            xff=f"{ALLOWED}, 173.245.48.1, {ATTACKER}, {NODE}",
            cf_connecting_ip=ALLOWED,
        )
        assert client_ip(request) == ATTACKER

    def test_cloudflare_worker_cannot_hand_over_a_spoofed_address(self: Self) -> None:
        request = make_request(
            xff=f"{ALLOWED}, {CF_WORKER}, {CF_EDGE}",
            cf_connecting_ip=CF_WORKER,
        )
        assert client_ip(request) == CF_WORKER

    def test_raw_tcp_from_cloudflare_without_zone_proof(self: Self) -> None:
        # Another Cloudflare account's Worker connect(): Cloudflare source IP,
        # any headers. Without the origin secret only Authenticated Origin
        # Pulls stops this, so it is a deployment precondition.
        request = make_request(xff=CF_EDGE, cf_connecting_ip=ALLOWED)
        assert client_ip(request) == ALLOWED

    @WITH_SECRET
    def test_raw_tcp_from_cloudflare_rejected_with_origin_secret(self: Self) -> None:
        request = make_request(xff=CF_EDGE, cf_connecting_ip=ALLOWED)
        assert client_ip(request) is None
        wrong = make_request(
            xff=CF_EDGE,
            cf_connecting_ip=ALLOWED,
            origin_secret="x",  # noqa: S106 (test value)
        )
        assert client_ip(wrong) is None

    @WITH_SECRET
    def test_our_zone_with_origin_secret(self: Self) -> None:
        assert client_ip(allowed_via_cloudflare(origin_secret=SECRET)) == ALLOWED

    @WITH_SECRET
    def test_origin_secret_closes_the_snat_gap(self: Self) -> None:
        # L4 load balancer with SNAT: the chain proves nothing, the secret does.
        direct = make_request(xff=f"{ALLOWED}, {NODE}", cf_connecting_ip=ALLOWED)
        assert client_ip(direct) is None
        via_zone = make_request(
            xff=f"{ALLOWED}, {ATTACKER}, {NODE}",
            cf_connecting_ip=ATTACKER,
            origin_secret=SECRET,
        )
        assert client_ip(via_zone) == ATTACKER

    @WITH_SECRET
    def test_origin_secret_without_usable_connecting_ip(self: Self) -> None:
        assert client_ip(make_request(xff=ALLOWED, origin_secret=SECRET)) is None
        request = allowed_via_cloudflare(cf_connecting_ip=NODE, origin_secret=SECRET)
        assert client_ip(request) is None

    @WITH_SECRET
    def test_internal_caller_rejected_when_secret_is_required(self: Self) -> None:
        assert client_ip(make_request(remote_addr=NODE)) is None

    @WITH_SECRET
    @override_settings(EXTRA_TRUSTED_PROXY_CIDRS=[f"{BOX}/32"])
    def test_trusted_forwarder_sends_the_secret(self: Self) -> None:
        request = make_request(
            remote_addr=SIDECAR,
            xff=f"{ALLOWED}, {BOX}",
            cf_connecting_ip=ALLOWED,
            origin_secret=SECRET,
        )
        assert client_ip(request) == ALLOWED

    def test_garbage_in_client_position_fails_closed(self: Self) -> None:
        request = make_request(xff=f"{ALLOWED}, not-an-ip, {NODE}")
        assert client_ip(request) is None

    def test_garbage_left_of_client_is_ignored(self: Self) -> None:
        request = make_request(xff=f"junk, {ATTACKER}, {NODE}")
        assert client_ip(request) == ATTACKER

    def test_ports_brackets_and_mapped_addresses(self: Self) -> None:
        assert client_ip(make_request(xff=f"{ATTACKER}:4431")) == ATTACKER
        assert client_ip(make_request(xff="[2001:db8::1]:443")) == "2001:db8::1"
        assert client_ip(make_request(xff=f"::ffff:{ATTACKER}")) == ATTACKER

    def test_missing_remote_addr_fails_closed(self: Self) -> None:
        assert client_ip(make_request(remote_addr="")) is None

    def test_untrusted_forwarder_is_the_client(self: Self) -> None:
        request = make_request(xff=f"{ALLOWED}, {BOX}")
        assert client_ip(request) == BOX

    @override_settings(EXTRA_TRUSTED_PROXY_CIDRS=[f"{BOX}/32"])
    def test_trusted_forwarder_is_skipped(self: Self) -> None:
        request = make_request(xff=f"{ALLOWED}, {BOX}")
        assert client_ip(request) == ALLOWED

    @override_settings(TRUSTED_PROXY_CIDRS=["192.168.0.0/16"])
    def test_trusted_proxy_cidrs_override_keeps_loopback(self: Self) -> None:
        # 10.x is no longer trusted, but the sidecar on loopback still is.
        request = make_request(xff=f"{ALLOWED}, {NODE}")
        assert client_ip(request) == NODE
        assert client_ip(make_request(xff=ATTACKER)) == ATTACKER
        assert client_ip(make_request(remote_addr="::1", xff=ATTACKER)) == ATTACKER

    def test_public_or_cgnat_load_balancer_collapses_strict_result(self: Self) -> None:
        # A load balancer address outside every trusted range becomes the
        # strict "client" for everybody: gates reject (visible in WARNINGs),
        # soft keys keep per-visitor values (see SoftClientIPTest).
        for visitor in (ALLOWED, VISITOR):
            request = make_request(
                xff=f"{visitor}, {CF_EDGE}, {CGNAT_LB}",
                cf_connecting_ip=visitor,
            )
            assert client_ip(request) == CGNAT_LB

    def test_stale_cloudflare_list_is_logged(self: Self) -> None:
        utils._stale_cloudflare_warning["last"] = 0.0
        request = make_request(xff=f"{ALLOWED}, 8.8.8.8", cf_connecting_ip=ALLOWED)
        with self.assertLogs(utils.logger, "WARNING") as logs:
            assert client_ip(request) == "8.8.8.8"
        assert "client_ip_cloudflare_list_stale" in logs.output[0]

    def test_stale_warning_not_logged_when_hop_is_the_client(self: Self) -> None:
        utils._stale_cloudflare_warning["last"] = 0.0
        request = make_request(xff=f"{ATTACKER}, {NODE}", cf_connecting_ip=ATTACKER)
        with mock.patch.object(utils.logger, "warning") as warning:
            assert client_ip(request) == ATTACKER
        warning.assert_not_called()

    def test_log_chain_is_truncated(self: Self) -> None:
        text = utils.log_chain("1.2.3.4, " * 200)
        assert len(text) <= utils.LOG_CHAIN_MAX_LENGTH + len("...(truncated)")
        assert text.endswith("...(truncated)")


class SoftClientIPTest(SimpleTestCase):
    def test_real_client_via_cloudflare(self: Self) -> None:
        assert soft_client_ip(spoofed_via_cloudflare()) == ATTACKER

    def test_direct_hit_with_forged_connecting_ip_keeps_the_peer(self: Self) -> None:
        # proxy protocol on: envoy appends the real peer; the header is a lie
        # that would otherwise give the client a fresh bucket per request.
        for forged in ("192.0.2.99", "192.0.2.100", ALLOWED):
            request = make_request(
                xff=f"{ALLOWED}, {ATTACKER}",
                cf_connecting_ip=forged,
            )
            assert soft_client_ip(request) == ATTACKER

    def test_load_balancer_collapse_falls_back_to_connecting_ip(self: Self) -> None:
        request = make_request(
            xff=f"{VISITOR}, {CF_EDGE}, {CGNAT_LB}",
            cf_connecting_ip=VISITOR,
        )
        assert soft_client_ip(request) == VISITOR

    @override_settings(TRUSTED_PROXY_CIDRS=["192.168.0.0/16"])
    def test_misconfigured_trust_falls_back_to_connecting_ip(self: Self) -> None:
        request = make_request(
            xff=f"{VISITOR}, {CF_EDGE}, {NODE}",
            cf_connecting_ip=VISITOR,
        )
        assert soft_client_ip(request) == VISITOR

    def test_internal_chain_uses_connecting_ip_without_secret(self: Self) -> None:
        request = make_request(remote_addr=NODE, cf_connecting_ip=VISITOR)
        assert soft_client_ip(request) == VISITOR

    def test_no_answer_returns_none(self: Self) -> None:
        assert soft_client_ip(make_request(xff="not-an-ip")) is None
        request = make_request(xff=f"{ALLOWED}, {CF_EDGE}")
        assert soft_client_ip(request) is None
        assert soft_client_ip(make_request(remote_addr=NODE)) is None

    @WITH_SECRET
    def test_secret_matched_uses_connecting_ip(self: Self) -> None:
        request = make_request(
            xff=f"{ALLOWED}, {NODE}",
            cf_connecting_ip=VISITOR,
            origin_secret=SECRET,
        )
        assert soft_client_ip(request) == VISITOR

    @WITH_SECRET
    def test_secret_missing_never_trusts_connecting_ip(self: Self) -> None:
        via_foreign_cf = make_request(xff=CF_EDGE, cf_connecting_ip=ALLOWED)
        assert soft_client_ip(via_foreign_cf) == CF_EDGE
        behind_nat = make_request(
            xff=f"{ALLOWED}, {CGNAT_LB}",
            cf_connecting_ip=ALLOWED,
        )
        assert soft_client_ip(behind_nat) == CGNAT_LB
        internal = make_request(remote_addr=NODE, cf_connecting_ip=ALLOWED)
        assert soft_client_ip(internal) is None
        direct = make_request(xff=f"{ALLOWED}, {ATTACKER}", cf_connecting_ip=ALLOWED)
        assert soft_client_ip(direct) == ATTACKER


class AllowlistTest(SimpleTestCase):
    def test_exact_address_is_not_a_prefix(self: Self) -> None:
        assert ip_in_allowlist("1.2.3.4", ["1.2.3.4"])
        assert not ip_in_allowlist("1.2.3.40", ["1.2.3.4"])

    def test_cidr_entries(self: Self) -> None:
        assert ip_in_allowlist("1.2.3.40", ["1.2.3.0/24"])
        assert ip_in_allowlist("2001:db8::5", ["2001:db8::/64"])
        assert not ip_in_allowlist("1.2.4.1", ["1.2.3.0/24"])

    def test_ipv4_mapped_entries(self: Self) -> None:
        assert ip_in_allowlist("1.2.3.4", ["::ffff:1.2.3.4"])
        assert ip_in_allowlist("1.2.3.4", ["::ffff:1.2.3.4/128"])
        assert ip_in_allowlist("::ffff:1.2.3.4", ["1.2.3.4"])
        assert not ip_in_allowlist("1.2.3.5", ["::ffff:1.2.3.4"])

    def test_invalid_entries_are_skipped(self: Self) -> None:
        with self.assertLogs(utils.logger, "WARNING"):
            assert not ip_in_allowlist("1.2.3.4", ["1.2.3."])
        assert not ip_in_allowlist("junk", ["1.2.3.4"])


class FakeShop:
    pk = 1

    @staticmethod
    def verify_ip(address) -> bool:
        return address == ALLOWED


class FakeView:
    kwargs: ClassVar[dict] = {"shop_pk": 1}


@mock.patch.object(permissions, "IP_REQUIRED", True)
@mock.patch.object(permissions, "get_object_or_404", return_value=FakeShop())
class IsIPValidPermissionTest(SimpleTestCase):
    def check(self: Self, request) -> bool:
        return permissions.IsIPValidPermission().has_permission(request, FakeView())

    @ENFORCE
    def test_spoofed_forwarded_for_is_rejected(self: Self, _shop) -> None:
        with self.assertRaises(InvalidIPException):
            self.check(spoofed_via_cloudflare())

    @ENFORCE
    def test_spoofed_forwarded_for_without_proxies_is_rejected(
        self: Self,
        _shop,
    ) -> None:
        with self.assertRaises(InvalidIPException):
            self.check(make_request(remote_addr=ATTACKER, xff=ALLOWED))

    @ENFORCE
    def test_missing_connecting_ip_is_rejected(self: Self, _shop) -> None:
        with self.assertRaises(InvalidIPException):
            self.check(make_request(xff=f"{ALLOWED}, {CF_EDGE}"))

    @ENFORCE
    @WITH_SECRET
    def test_foreign_cloudflare_traffic_is_rejected(self: Self, _shop) -> None:
        with self.assertRaises(InvalidIPException):
            self.check(make_request(xff=CF_EDGE, cf_connecting_ip=ALLOWED))

    @ENFORCE
    def test_allowlisted_client_via_trusted_chain_passes(self: Self, _shop) -> None:
        assert self.check(allowed_via_cloudflare()) is True

    @ENFORCE
    def test_allowlisted_remote_addr_without_forwarded_for_passes(
        self: Self,
        _shop,
    ) -> None:
        assert self.check(make_request(remote_addr=ALLOWED)) is True

    @LEGACY
    def test_legacy_mode_keeps_the_old_decision(self: Self, _shop) -> None:
        # the bug this PR fixes, kept intentionally for CLIENT_IP_MODE=legacy
        assert self.check(spoofed_via_cloudflare()) is True

    @SHADOW
    def test_shadow_mode_decides_like_legacy_and_logs_mismatch(
        self: Self,
        _shop,
    ) -> None:
        with self.assertLogs(permissions.logger, "WARNING") as logs:
            assert self.check(spoofed_via_cloudflare()) is True
        line = logs.output[0]
        assert "client_ip_shadow_mismatch" in line
        assert f"legacy_ip={ALLOWED}" in line
        assert f"client_ip={ATTACKER}" in line
        assert "client_ip_allowed=False" in line

    @SHADOW
    def test_shadow_mode_silent_when_both_agree(self: Self, _shop) -> None:
        with mock.patch.object(permissions.logger, "warning") as warning:
            assert self.check(make_request(remote_addr=ALLOWED)) is True
        warning.assert_not_called()

    @SHADOW
    def test_shadow_log_truncates_the_chain(self: Self, _shop) -> None:
        request = make_request(
            xff=", ".join([ALLOWED] * 200) + f", {ATTACKER}, {CF_EDGE}",
            cf_connecting_ip=ATTACKER,
        )
        with self.assertLogs(permissions.logger, "WARNING") as logs:
            self.check(request)
        assert "...(truncated)" in logs.output[0]
        assert len(logs.output[0]) < MAX_LOG_LINE


@mock.patch.object(permissions, "IP_REQUIRED", True)
class IsSupportIPValidPermissionTest(SimpleTestCase):
    def check(self: Self, request, allowlist=(ALLOWED,)) -> bool:
        groups = mock.Mock()
        groups.values_list.return_value = [7]
        request.user = SimpleNamespace(groups=groups)
        support_group = mock.Mock()
        support_group.objects.filter.return_value.values_list.return_value = [
            list(allowlist),
        ]
        with mock.patch.object(permissions, "SupportGroup", support_group):
            return permissions.IsSupportIPValidPermission().has_permission(
                request,
                None,
            )

    @ENFORCE
    def test_spoofed_forwarded_for_is_rejected(self: Self) -> None:
        assert self.check(spoofed_via_cloudflare()) is False

    @ENFORCE
    def test_allowlisted_client_via_trusted_chain_passes(self: Self) -> None:
        assert self.check(allowed_via_cloudflare()) is True

    @ENFORCE
    def test_prefix_neighbour_is_rejected(self: Self) -> None:
        request = make_request(remote_addr="1.2.3.40")
        assert self.check(request, allowlist=("1.2.3.4",)) is False
        assert self.check(request, allowlist=("1.2.3.0/24",)) is True

    @LEGACY
    def test_legacy_mode_keeps_prefix_matching(self: Self) -> None:
        request = make_request(remote_addr="1.2.3.40")
        assert self.check(request, allowlist=("1.2.3.4",)) is True

    @SHADOW
    def test_shadow_mode_logs_a_matching_difference(self: Self) -> None:
        request = make_request(remote_addr="1.2.3.40")
        with self.assertLogs(permissions.logger, "WARNING") as logs:
            assert self.check(request, allowlist=("1.2.3.4",)) is True
        assert "client_ip_shadow_mismatch" in logs.output[0]
        assert "client_ip_allowed=False" in logs.output[0]


class RateLimitAndAuditKeysTest(SimpleTestCase):
    @ENFORCE
    def test_enforce_uses_the_real_client(self: Self) -> None:
        request = spoofed_via_cloudflare()
        assert ScopedRateThrottle().get_ident(request) == ATTACKER
        assert AccountAdapter().get_client_ip(request) == ATTACKER
        assert session_client_ip(request) == ATTACKER

    @ENFORCE
    def test_enforce_without_answer_keeps_legacy_keys(self: Self) -> None:
        request = make_request(xff=f"{ALLOWED}, {CF_EDGE}")
        assert ScopedRateThrottle().get_ident(request) == f"{ALLOWED},{CF_EDGE}"
        assert AccountAdapter().get_client_ip(request) == ALLOWED
        assert session_client_ip(request) == ALLOWED

    @ENFORCE
    def test_enforce_load_balancer_collapse_keeps_visitors_apart(self: Self) -> None:
        keys = {
            ScopedRateThrottle().get_ident(
                make_request(
                    xff=f"{visitor}, {CF_EDGE}, {CGNAT_LB}",
                    cf_connecting_ip=visitor,
                ),
            )
            for visitor in (ALLOWED, VISITOR)
        }
        assert keys == {ALLOWED, VISITOR}

    @SHADOW
    def test_shadow_keeps_legacy_keys(self: Self) -> None:
        request = spoofed_via_cloudflare()
        assert ScopedRateThrottle().get_ident(request) == (
            f"{ALLOWED},{ATTACKER},{CF_EDGE}"
        )
        assert AccountAdapter().get_client_ip(request) == ALLOWED
        assert session_client_ip(request) == ALLOWED


class SettingsHelpersTest(SimpleTestCase):
    def test_cidr_list_drops_empty_items(self: Self) -> None:
        with mock.patch.dict("os.environ", {"X_CIDRS": "10.0.0.0/8,, 1.2.3.4 ,"}):
            assert gateway_settings._cidr_list("X_CIDRS") == ["10.0.0.0/8", "1.2.3.4"]

    def test_cidr_list_names_the_variable(self: Self) -> None:
        with (
            mock.patch.dict("os.environ", {"X_CIDRS": "10.0.0.0/33"}),
            self.assertRaisesMessage(ImproperlyConfigured, "X_CIDRS"),
        ):
            gateway_settings._cidr_list("X_CIDRS")

    def test_header_name_must_survive_runserver(self: Self) -> None:
        gateway_settings._check_header_name("H", "X-ArzSepaar-Origin-Auth")
        gateway_settings._check_header_name("H", "")
        for bad in ("X_ArzSepaar_Auth", "X ArzSepaar", "X-ArzSepaar:"):
            with self.assertRaises(ImproperlyConfigured):
                gateway_settings._check_header_name("H", bad)
