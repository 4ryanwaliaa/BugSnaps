from __future__ import annotations

import http.server
import io
import os
import sys
import threading
import unittest
import urllib.request
from contextlib import redirect_stderr
from datetime import datetime, timezone
from unittest import mock

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from myrecon_community.cli import main as cli_main
from myrecon_community.dns_records import parse_doh_json, query_doh_records, resolve_local_addresses
from myrecon_community.http_headers import _SafeRedirectHandler, grade_security_headers, inspect_http_headers
from myrecon_community.scope import extract_target_host, is_private_or_reserved_ip, validate_scope
from myrecon_community.tls_inspector import inspect_tls, parse_certificate_dict


class _LoopbackHandler(http.server.BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path == "/missing":
            self.send_response(404)
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            self.wfile.write(b"not found")
            return
        if self.path == "/redirect-loopback":
            self.send_response(302)
            self.send_header("Location", "http://127.0.0.1:9/internal")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Permissions-Policy", "camera=(), microphone=()")
        self.send_header("Set-Cookie", "session=abc; HttpOnly; Secure; SameSite=Lax")
        self.end_headers()
        self.wfile.write(b"ok")

    def log_message(self, format: str, *args: object) -> None:
        return


class MyReconCommunityTests(unittest.TestCase):
    def test_scope_validation_and_private_ip_guard(self) -> None:
        self.assertTrue(is_private_or_reserved_ip("127.0.0.1"))
        self.assertTrue(is_private_or_reserved_ip("10.0.0.1"))
        self.assertFalse(is_private_or_reserved_ip("93.184.216.34"))

        blocked = validate_scope("http://127.0.0.1:8080/admin", allow_domains=["example.com"])
        self.assertFalse(blocked["allowed"])

        allowed = validate_scope("https://api.example.com/v1", allow_domains=["example.com"])
        self.assertTrue(allowed["allowed"])

        denied = validate_scope("https://other.org", allow_domains=["example.com"])
        self.assertFalse(denied["allowed"])

        cidr_ok = validate_scope("93.184.216.34", allow_cidrs=["93.184.216.0/24"])
        self.assertTrue(cidr_ok["allowed"])

        cidr_priv = validate_scope("10.20.30.40", allow_cidrs=["10.20.0.0/16"], allow_private=True)
        self.assertTrue(cidr_priv["allowed"])

    def test_tls_certificate_parser(self) -> None:
        cert = {
            "subject": ((("commonName", "example.com"),),),
            "issuer": ((("organizationName", "Let's Encrypt"),),),
            "subjectAltName": (("DNS", "example.com"), ("DNS", "www.example.com")),
            "notBefore": "Nov 01 00:00:00 2026 GMT",
            "notAfter": "Dec 10 00:00:00 2026 GMT",
        }
        parsed = parse_certificate_dict(
            cert,
            protocol_version="TLSv1.3",
            cipher=("TLS_AES_256_GCM_SHA384", "TLSv1.3", 256),
            now=datetime(2026, 12, 1, tzinfo=timezone.utc),
        )
        self.assertFalse(parsed["expired"])
        self.assertEqual(parsed["days_remaining"], 9)
        self.assertEqual(parsed["findings"][0]["id"], "tls-cert-expiring-soon")

    def test_http_headers_grader_and_local_loopback_server(self) -> None:
        weak = grade_security_headers(
            {"Content-Security-Policy": "default-src *; script-src 'unsafe-inline'"},
            set_cookie_headers=["sid=123"],
            is_https=True,
        )
        ids = {f["id"] for f in weak["findings"]}
        self.assertIn("missing-hsts", ids)
        self.assertIn("weak-csp-unsafe", ids)
        self.assertIn("weak-csp-wildcard", ids)
        self.assertIn("cookie-flags", ids)

        server = http.server.HTTPServer(("127.0.0.1", 0), _LoopbackHandler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            port = server.server_address[1]
            res = inspect_http_headers(f"http://127.0.0.1:{port}/", allow_private=True)
            self.assertEqual(res["status_code"], 200)
            self.assertEqual(res["score"], 100)
            self.assertEqual(res["findings"], [])
        finally:
            server.shutdown()
            server.server_close()

    def test_doh_parser_and_cli(self) -> None:
        parsed = parse_doh_json(
            {"Answer": [{"name": "example.com.", "type": 1, "TTL": 300, "data": "93.184.216.34"}]}
        )
        self.assertEqual(len(parsed), 1)
        self.assertEqual(parsed[0]["data"], "93.184.216.34")
        self.assertEqual(cli_main(["check-scope", "--target", "https://app.example.com", "--allow", "example.com"]), 0)
        self.assertEqual(cli_main(["check-scope", "--target", "https://evil.org", "--allow", "example.com"]), 2)

    def test_http_404_without_set_cookie_and_redirect_tls_private_guards(self) -> None:
        server = http.server.HTTPServer(("127.0.0.1", 0), _LoopbackHandler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            port = server.server_address[1]
            # 404 response without Set-Cookie must not crash with TypeError
            res_404 = inspect_http_headers(f"http://127.0.0.1:{port}/missing", allow_private=True)
            self.assertEqual(res_404["status_code"], 404)
            self.assertIn("x-content-type-options", res_404["present_headers"])

            # Direct redirect handler check for loopback target when allow_private=False
            handler = _SafeRedirectHandler(allow_private=False)
            req = urllib.request.Request("https://public.example/start")
            with self.assertRaises(ValueError):
                handler.redirect_request(req, None, 302, "Found", {}, f"http://127.0.0.1:{port}/missing")

            # Live 302-to-loopback response must be blocked when allow_private=False
            from myrecon_community import scope as scope_mod

            real_ensure = scope_mod.ensure_public_host
            calls = {"n": 0}

            def allow_first_only(host: str) -> None:
                calls["n"] += 1
                if calls["n"] == 1:
                    return None
                return real_ensure(host)

            with mock.patch("myrecon_community.http_headers.ensure_public_host", side_effect=allow_first_only):
                with self.assertRaises(ValueError):
                    inspect_http_headers(f"http://127.0.0.1:{port}/redirect-loopback", allow_private=False)
        finally:
            server.shutdown()
            server.server_close()

        # TLS inspector blocks private/loopback targets unless allow_private=True
        for blocked_host in ("127.0.0.1", "localhost", "::ffff:127.0.0.1"):
            with self.assertRaises(ValueError):
                inspect_tls(blocked_host, port=443)

        # CLI catches private-host errors cleanly without raw tracebacks
        err_buf = io.StringIO()
        with redirect_stderr(err_buf):
            self.assertEqual(cli_main(["inspect-headers", "--url", "http://127.0.0.1:80/"]), 1)
            self.assertEqual(cli_main(["inspect-tls", "--host", "127.0.0.1"]), 1)
        self.assertIn("Error:", err_buf.getvalue())

    def test_dns_port_and_scope_empty_and_boundary_validation(self) -> None:
        for bad_domain in ("", "   ", "https://example.com", "example..com", "-bad.example.com", "user@example.com"):
            with self.assertRaises(ValueError):
                resolve_local_addresses(bad_domain)
            with self.assertRaises(ValueError):
                query_doh_records(bad_domain)

        with self.assertRaises(ValueError):
            query_doh_records("example.com", record_types=[])
        with self.assertRaises(ValueError):
            query_doh_records("example.com", record_types=[""])

        err_buf = io.StringIO()
        with redirect_stderr(err_buf):
            self.assertEqual(cli_main(["dns", "--domain", "", "--local-only"]), 1)
            self.assertEqual(cli_main(["dns", "--domain", "   ", "--local-only"]), 1)
            self.assertEqual(cli_main(["dns", "--domain", "example.com", "--types"]), 1)
            self.assertEqual(cli_main(["inspect-tls", "--host", "example.com", "--port", "-1"]), 1)
            self.assertEqual(cli_main(["inspect-tls", "--host", "example.com", "--port", "70000"]), 1)
        self.assertIn("Error:", err_buf.getvalue())

        wildcard_dot = validate_scope("https://example.com", allow_domains=["*."])
        self.assertFalse(wildcard_dot["allowed"])
        self.assertEqual(wildcard_dot["reason"], "At least one authorized --allow domain or CIDR is required.")

        empty_cidr = validate_scope("https://example.com", allow_cidrs=[""])
        self.assertFalse(empty_cidr["allowed"])
        self.assertEqual(empty_cidr["reason"], "At least one authorized --allow domain or CIDR is required.")

        self.assertEqual(extract_target_host("user:pass@example.com:8443/login"), "example.com")


if __name__ == "__main__":
    unittest.main()
