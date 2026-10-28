import unittest
from nginx_smoke import Scripts, check_body, check_security_headers, check_version, script_paths


class SmokeChecks(unittest.TestCase):
    def test_requires_exact_nginx_version(self):
        check_version("nginx version: nginx/1.30.6\n")
        for output in ("nginx version: nginx/1.30.60", "nginx/1.25.0", "unknown"):
            with self.subTest(output=output), self.assertRaisesRegex(RuntimeError, "Expected nginx"):
                check_version(output)

    def test_rejects_welcome_page_even_with_http_200(self):
        with self.assertRaisesRegex(RuntimeError, "Vendor welcome"):
            check_body(b"<html><title>Welcome to nginx!</title></html>")

    def test_requires_application_asset(self):
        with self.assertRaisesRegex(RuntimeError, "no JavaScript"):
            script_paths(b"<html><title>some other successful page</title></html>")

    def test_script_url_is_fetched_only_from_container(self):
        self.assertEqual(script_paths(b'<script src="https://checkout.example/assets/app.js"></script>'), ["/assets/app.js"])

    def test_inline_script_is_not_an_asset(self):
        parser = Scripts()
        parser.feed("<script>console.log('inline')</script>")
        self.assertEqual(parser.paths, [])


POLICY = ("default-src 'self'; script-src 'self' https://ci.invalid; style-src 'self' 'unsafe-inline'; "
          "connect-src 'self' https://api.example/; object-src 'none'; base-uri 'self'")
HEADERS = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin",
    "Permissions-Policy": "camera=()",
    "Content-Security-Policy": "frame-ancestors 'none'",
    "Content-Security-Policy-Report-Only": POLICY,
}


class SecurityHeaders(unittest.TestCase):
    def test_all_headers_pass(self):
        check_security_headers(HEADERS)
        check_security_headers(HEADERS, connect="https://api.example")

    def test_header_names_are_case_insensitive(self):
        check_security_headers({name.lower(): value for name, value in HEADERS.items()})
        check_security_headers({name.upper(): value for name, value in HEADERS.items()})

    def test_each_missing_header_fails(self):
        for name in HEADERS:
            headers = {key: value for key, value in HEADERS.items() if key != name}
            with self.subTest(name=name), self.assertRaisesRegex(RuntimeError, "missing"):
                check_security_headers(headers)

    def test_wrong_frame_ancestors_fails(self):
        with self.assertRaisesRegex(RuntimeError, "frame-ancestors"):
            check_security_headers(HEADERS, frame_ancestors="*")
        check_security_headers({**HEADERS, "Content-Security-Policy": "frame-ancestors *"}, frame_ancestors="*")

    def test_frame_ancestors_any_alias_means_star(self):
        check_security_headers({**HEADERS, "Content-Security-Policy": "frame-ancestors *"}, frame_ancestors="any")
        check_security_headers({**HEADERS, "Content-Security-Policy": "frame-ancestors *"}, frame_ancestors="ANY")
        with self.assertRaisesRegex(RuntimeError, "frame-ancestors"):
            check_security_headers(HEADERS, frame_ancestors="any")

    def test_wrong_csp_header_name_fails(self):
        with self.assertRaisesRegex(RuntimeError, "missing full policy"):
            check_security_headers(HEADERS, csp_header="Content-Security-Policy-Enforced")
        # Enforce name set but only frame-ancestors is sent: no full policy.
        with self.assertRaisesRegex(RuntimeError, "script-src"):
            check_security_headers(HEADERS, csp_header="Content-Security-Policy")

    def test_two_enforced_csp_headers_pass(self):
        # Phase 2: nginx sends frame-ancestors and the full policy as two separate headers.
        headers = {key: value for key, value in HEADERS.items() if not key.startswith("Content-Security")}
        headers["content-security-policy"] = ["frame-ancestors 'none'", POLICY]
        check_security_headers(headers, csp_header="Content-Security-Policy")
        headers["content-security-policy"] = [POLICY, "frame-ancestors 'none'"]
        check_security_headers(headers, csp_header="Content-Security-Policy")
        with self.assertRaisesRegex(RuntimeError, "frame-ancestors"):
            check_security_headers(headers, frame_ancestors="*", csp_header="Content-Security-Policy")

    def test_unsafe_script_sources_fail(self):
        for source in ("'unsafe-inline'", "'unsafe-eval'"):
            headers = {**HEADERS, "Content-Security-Policy-Report-Only": POLICY.replace("https://ci.invalid", source)}
            with self.subTest(source=source), self.assertRaisesRegex(RuntimeError, "script-src allows"):
                check_security_headers(headers)

    def test_script_src_elem_unsafe_fails(self):
        policy = POLICY + "; script-src-elem 'self' 'UNSAFE-INLINE'"
        with self.assertRaisesRegex(RuntimeError, "script-src-elem allows"):
            check_security_headers({**HEADERS, "Content-Security-Policy-Report-Only": policy})

    def test_empty_expect_connect_is_an_error(self):
        for value in ("", "  "):
            with self.subTest(value=value), self.assertRaisesRegex(RuntimeError, "must not be empty"):
                check_security_headers(HEADERS, connect=value)

    def test_object_src_and_connect_are_checked(self):
        with self.assertRaisesRegex(RuntimeError, "object-src"):
            check_security_headers({**HEADERS, "Content-Security-Policy-Report-Only": POLICY.replace("object-src 'none'", "object-src *")})
        with self.assertRaisesRegex(RuntimeError, "connect-src"):
            check_security_headers(HEADERS, connect="https://other.example/")


if __name__ == "__main__":
    unittest.main()
