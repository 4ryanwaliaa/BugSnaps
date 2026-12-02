from __future__ import annotations

import io
import json
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from phishlens_community.cli import main as cli_main
from phishlens_community.email_headers import inspect_eml_text
from phishlens_community.url_analyzer import analyze_phishing_message, analyze_phishing_url, decode_punycode_label


class PhishLensCommunityTests(unittest.TestCase):
    def test_refang_and_userinfo_high_risk(self) -> None:
        res = analyze_phishing_url("hxxps://paypa1[.]com@evil.example/login")
        self.assertTrue(res["ok"])
        self.assertEqual(res["verdict"], "high-risk")
        ids = {f["id"] for f in res["findings"]}
        self.assertIn("defanged-input", ids)
        self.assertIn("userinfo", ids)

    def test_punycode_and_homoglyph_brand_match(self) -> None:
        # "аpple" with Cyrillic 'а' (U+0430) encoded in punycode
        encoded = "аpple".encode("punycode").decode("ascii")
        xn_label = f"xn--{encoded}"
        decoded = decode_punycode_label(xn_label)
        self.assertEqual(decoded, "аpple")
        res = analyze_phishing_url(f"https://{xn_label}.example.com/signin")
        self.assertTrue(res["ok"])
        ids = {f["id"] for f in res["findings"]}
        self.assertIn("internationalized-domain", ids)
        self.assertIn("unicode-brand-lookalike", ids)

    def test_brand_typo_and_embedded_redirects(self) -> None:
        res = analyze_phishing_url(
            "https://microsft-verify.example.com/auth?next=https%3A%2F%2Fevil.example%2Fsteal"
        )
        self.assertTrue(res["ok"])
        ids = {f["id"] for f in res["findings"]}
        self.assertIn("brand-lookalike", ids)
        self.assertIn("external-redirect-parameter", ids)
        self.assertIn("evil.example", res["embeddedHosts"])

    def test_message_mismatch_and_urgency(self) -> None:
        res = analyze_phishing_message(
            url="https://login.evil.example/reset",
            displayed_link="https://paypal.com/account",
            message_text="Urgently verify your password and one-time code within 24 hours.",
        )
        self.assertTrue(res["ok"])
        self.assertEqual(res["verdict"], "high-risk")
        ids = {f["id"] for f in res["findings"]}
        self.assertIn("displayed-destination-mismatch", ids)
        self.assertIn("message-urgency", ids)
        self.assertIn("message-credentials", ids)

    def test_eml_header_alignment_and_auth_fail(self) -> None:
        eml = (
            "From: Security <alert@trustedbank.example>\r\n"
            "Reply-To: support@attacker-mail.example\r\n"
            "Return-Path: <bounce@mailer-unknown.example>\r\n"
            "Authentication-Results: mx.example; spf=fail; dkim=none; dmarc=fail\r\n"
            "Received: from relay.example by mx.example; Mon, 01 Dec 2026 10:00:00 +0000\r\n"
            "Subject: Action Required\r\n"
            "Content-Type: text/plain; charset=utf-8\r\n\r\n"
            "Verify your session at https://bit.ly/3example now.\r\n"
        )
        report = inspect_eml_text(eml)
        self.assertEqual(report["verdict"], "high-risk")
        self.assertEqual(report["authentication"]["spf"], "fail")
        self.assertEqual(report["authentication"]["dmarc"], "fail")
        ids = {f["id"] for f in report["findings"]}
        self.assertIn("reply-to-mismatch", ids)
        self.assertIn("return-path-mismatch", ids)
        self.assertIn("auth-spf-fail", ids)

    def test_cli_inspect_batch(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            batch_file = os.path.join(tmpdir, "urls.txt")
            with open(batch_file, "w", encoding="utf-8") as fh:
                fh.write("https://bugsnaps.in/pricing\nhxxp://192.0.2.10/login\n")
            code = cli_main(["inspect-batch", batch_file, "--format", "json"])
            self.assertEqual(code, 0)

    def test_schemeless_userinfo_uppercase_punycode_and_missing_file_cli(self) -> None:
        # Userinfo without explicit scheme should be parsed as userinfo trap, not an unknown scheme
        res = analyze_phishing_url("user:pass@evil.example/login")
        self.assertTrue(res["ok"])
        self.assertEqual(res["hostname"], "evil.example")
        self.assertEqual(res["verdict"], "high-risk")
        self.assertIn("userinfo", {f["id"] for f in res["findings"]})

        # Non-HTTP schemes with @ remain rejected
        mailto = analyze_phishing_url("mailto:analyst@example.com")
        self.assertFalse(mailto["ok"])

        # Case-insensitive xn-- prefix decoding
        encoded = "аpple".encode("punycode").decode("ascii").upper()
        decoded = decode_punycode_label(f"XN--{encoded}")
        self.assertIsNotNone(decoded)
        self.assertEqual(decoded.lower(), "аpple")

        # Missing file inputs must exit cleanly with status 1 instead of crashing with traceback
        err_buf = io.StringIO()
        with redirect_stderr(err_buf):
            self.assertEqual(cli_main(["inspect-eml", "does-not-exist.eml"]), 1)
            self.assertEqual(cli_main(["inspect-batch", "does-not-exist.txt"]), 1)
        self.assertIn("Error:", err_buf.getvalue())


if __name__ == "__main__":
    unittest.main()
