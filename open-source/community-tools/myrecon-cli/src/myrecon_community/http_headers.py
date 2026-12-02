from __future__ import annotations

import urllib.error
import urllib.request
from typing import Any, Dict, List, Mapping, Optional, Sequence
from urllib.parse import urlparse

from myrecon_community.scope import ensure_public_host


def grade_security_headers(
    headers: Mapping[str, str],
    set_cookie_headers: Sequence[str] = (),
    is_https: bool = True,
) -> Dict[str, Any]:
    norm: Dict[str, str] = {k.lower(): v for k, v in headers.items()}
    findings: List[Dict[str, str]] = []
    present: Dict[str, str] = {}

    hsts = norm.get("strict-transport-security", "")
    if hsts:
        present["strict-transport-security"] = hsts
    elif is_https:
        findings.append(
            {
                "id": "missing-hsts",
                "severity": "moderate",
                "title": "Missing Strict-Transport-Security (HSTS) header",
                "detail": "Add Strict-Transport-Security with an explicit max-age on HTTPS responses.",
            }
        )

    csp = norm.get("content-security-policy", "")
    if csp:
        present["content-security-policy"] = csp
        lower_csp = csp.lower()
        if "'unsafe-inline'" in lower_csp or "'unsafe-eval'" in lower_csp:
            findings.append(
                {
                    "id": "weak-csp-unsafe",
                    "severity": "moderate",
                    "title": "CSP allows 'unsafe-inline' or 'unsafe-eval'",
                    "detail": "Weakens XSS mitigation; prefer nonces or hashes instead of unsafe script directives.",
                }
            )
        if re_has_wildcard_script(lower_csp):
            findings.append(
                {
                    "id": "weak-csp-wildcard",
                    "severity": "moderate",
                    "title": "CSP contains wildcard script or default source (*)",
                    "detail": "Restrict script-src/default-src to explicit trusted origins.",
                }
            )
    else:
        findings.append(
            {
                "id": "missing-csp",
                "severity": "moderate",
                "title": "Missing Content-Security-Policy header",
                "detail": "Define a Content-Security-Policy to limit script and resource origins.",
            }
        )

    if norm.get("x-content-type-options", "").lower() != "nosniff":
        findings.append(
            {
                "id": "missing-xcto",
                "severity": "low",
                "title": "Missing or non-standard X-Content-Type-Options",
                "detail": "Set X-Content-Type-Options: nosniff.",
            }
        )
    else:
        present["x-content-type-options"] = norm["x-content-type-options"]

    xfo = norm.get("x-frame-options", "")
    has_frame_ancestors = "frame-ancestors" in csp.lower()
    if xfo:
        present["x-frame-options"] = xfo
    elif not has_frame_ancestors:
        findings.append(
            {
                "id": "missing-clickjacking-protection",
                "severity": "low",
                "title": "Missing X-Frame-Options or CSP frame-ancestors",
                "detail": "Restrict framing with CSP frame-ancestors or X-Frame-Options.",
            }
        )

    for key in ("referrer-policy", "permissions-policy"):
        if key in norm:
            present[key] = norm[key]
        else:
            findings.append(
                {
                    "id": f"missing-{key}",
                    "severity": "info",
                    "title": f"Missing {key} header",
                    "detail": f"Consider setting {key} to constrain browser feature/referrer exposure.",
                }
            )

    cookie_issues: List[str] = []
    for raw_cookie in set_cookie_headers:
        lower_c = raw_cookie.lower()
        name = raw_cookie.split("=", 1)[0].strip()
        if "httponly" not in lower_c:
            cookie_issues.append(f"{name}: missing HttpOnly")
        if is_https and "secure" not in lower_c:
            cookie_issues.append(f"{name}: missing Secure")
        if "samesite" not in lower_c:
            cookie_issues.append(f"{name}: missing SameSite")
    if cookie_issues:
        findings.append(
            {
                "id": "cookie-flags",
                "severity": "moderate",
                "title": "Cookie security flags incomplete",
                "detail": "; ".join(cookie_issues),
            }
        )

    score = max(0, 100 - sum(15 if f["severity"] == "moderate" else 8 if f["severity"] == "low" else 3 for f in findings))
    return {
        "score": score,
        "present_headers": present,
        "findings": findings,
    }


def re_has_wildcard_script(lower_csp: str) -> bool:
    for directive in lower_csp.split(";"):
        part = directive.strip()
        if part.startswith("script-src") or part.startswith("default-src"):
            tokens = part.split()[1:]
            if "*" in tokens:
                return True
    return False


class _SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
    def __init__(self, allow_private: bool = False) -> None:
        super().__init__()
        self.allow_private = allow_private

    def redirect_request(
        self,
        req: urllib.request.Request,
        fp: Any,
        code: int,
        msg: str,
        headers: Any,
        newurl: str,
    ) -> Optional[urllib.request.Request]:
        parsed_next = urlparse(newurl)
        if parsed_next.scheme.lower() not in ("http", "https") or not parsed_next.hostname:
            if fp is not None:
                fp.close()
            raise ValueError("Redirect target must be a valid http:// or https:// URL.")
        if not self.allow_private:
            try:
                ensure_public_host(parsed_next.hostname)
            except ValueError:
                if fp is not None:
                    fp.close()
                raise
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def inspect_http_headers(url: str, timeout: float = 8.0, allow_private: bool = False) -> Dict[str, Any]:
    parsed = urlparse(url)
    if parsed.scheme.lower() not in ("http", "https") or not parsed.hostname:
        raise ValueError("Provide a valid http:// or https:// URL.")
    host = parsed.hostname
    if not allow_private:
        ensure_public_host(host)

    opener = urllib.request.build_opener(_SafeRedirectHandler(allow_private=allow_private))
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": "MyRecon-Community/0.1"})
    try:
        with opener.open(req, timeout=timeout) as resp:
            status = getattr(resp, "status", resp.getcode())
            header_dict = dict(resp.headers.items())
            set_cookies = resp.headers.get_all("Set-Cookie") or []
    except urllib.error.HTTPError as err:
        try:
            status = err.code
            header_dict = dict(err.headers.items()) if err.headers else {}
            set_cookies = (err.headers.get_all("Set-Cookie") or []) if err.headers else []
        finally:
            err.close()

    report = grade_security_headers(header_dict, set_cookies, is_https=parsed.scheme.lower() == "https")
    report["url"] = url
    report["status_code"] = status
    return report
