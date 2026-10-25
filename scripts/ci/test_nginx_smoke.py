import unittest
from nginx_smoke import Scripts, check_body, check_version, script_paths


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


if __name__ == "__main__":
    unittest.main()
