from __future__ import annotations

import re
from email import policy
from email.parser import BytesParser, Parser
from email.utils import parseaddr
from typing import Any, Dict, List, Optional

from phishlens_community.url_analyzer import analyze_phishing_url

URL_EXTRACT_RE = re.compile(r"https?://[^\s<>\"')]+", re.IGNORECASE)
AUTH_RESULT_RE = re.compile(r"\b(spf|dkim|dmarc)=([a-z0-9_-]+)", re.IGNORECASE)


def _extract_domain(header_value: str) -> str:
    _, addr = parseaddr(header_value or "")
    if "@" in addr:
        return addr.rsplit("@", 1)[-1].strip().lower().rstrip(">.")
    return ""


def _parse_auth_results(headers: List[str]) -> Dict[str, str]:
    results: Dict[str, str] = {"spf": "unknown", "dkim": "unknown", "dmarc": "unknown"}
    for header in headers:
        for proto, outcome in AUTH_RESULT_RE.findall(header):
            key = proto.lower()
            if results.get(key) == "unknown":
                results[key] = outcome.lower()
    return results


def inspect_eml_bytes(raw_bytes: bytes) -> Dict[str, Any]:
    msg = BytesParser(policy=policy.default).parsebytes(raw_bytes)
    return _inspect_message(msg)


def inspect_eml_text(raw_text: str) -> Dict[str, Any]:
    msg = Parser(policy=policy.default).parsestr(raw_text)
    return _inspect_message(msg)


def _inspect_message(msg: Any) -> Dict[str, Any]:
    from_raw = str(msg.get("From") or "")
    reply_to_raw = str(msg.get("Reply-To") or "")
    return_path_raw = str(msg.get("Return-Path") or "")
    subject = str(msg.get("Subject") or "")

    from_domain = _extract_domain(from_raw)
    reply_to_domain = _extract_domain(reply_to_raw)
    return_path_domain = _extract_domain(return_path_raw)

    auth_headers = [str(v) for v in (msg.get_all("Authentication-Results") or [])]
    auth = _parse_auth_results(auth_headers)
    if auth["spf"] == "unknown":
        received_spf = str(msg.get("Received-SPF") or "").strip().lower()
        if received_spf:
            first_tok = received_spf.split(None, 1)[0]
            if first_tok in ("pass", "fail", "softfail", "neutral", "none", "temperror", "permerror"):
                auth["spf"] = first_tok

    received_hops = [str(v).strip() for v in (msg.get_all("Received") or [])]
    findings: List[Dict[str, str]] = []

    for proto in ("spf", "dkim", "dmarc"):
        state = auth.get(proto, "unknown")
        if state in ("fail", "softfail", "permerror"):
            findings.append(
                {
                    "id": f"auth-{proto}-fail",
                    "title": f"{proto.upper()} authentication reported {state}",
                    "detail": f"Authentication-Results indicates {proto}={state}. Verify sender authenticity before acting.",
                    "severity": "high",
                }
            )
        elif state == "none":
            findings.append(
                {
                    "id": f"auth-{proto}-none",
                    "title": f"No {proto.upper()} authentication result present",
                    "detail": f"Message arrived with {proto}=none.",
                    "severity": "moderate",
                }
            )

    if from_domain and reply_to_domain and reply_to_domain != from_domain:
        findings.append(
            {
                "id": "reply-to-mismatch",
                "title": "Reply-To domain differs from From domain",
                "detail": f"From uses '{from_domain}' while Reply-To uses '{reply_to_domain}'.",
                "severity": "high",
            }
        )

    if from_domain and return_path_domain and not (
        return_path_domain == from_domain or return_path_domain.endswith(f".{from_domain}")
    ):
        findings.append(
            {
                "id": "return-path-mismatch",
                "title": "Return-Path domain is not aligned with From domain",
                "detail": f"From uses '{from_domain}' while Return-Path uses '{return_path_domain}'.",
                "severity": "moderate",
            }
        )

    body_text_parts: List[str] = []
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() in ("text/plain", "text/html"):
                try:
                    body_text_parts.append(str(part.get_content()))
                except (LookupError, TypeError, ValueError):
                    pass
    else:
        try:
            body_text_parts.append(str(msg.get_content()))
        except (LookupError, TypeError, ValueError):
            pass

    urls_found: List[str] = []
    seen_urls = set()
    for url_match in URL_EXTRACT_RE.findall("\n".join(body_text_parts)):
        cleaned = url_match.rstrip(".,;)")
        if cleaned not in seen_urls:
            seen_urls.add(cleaned)
            urls_found.append(cleaned)
        if len(urls_found) >= 20:
            break

    url_reviews: List[Dict[str, Any]] = []
    for url in urls_found:
        res = analyze_phishing_url(url)
        if res.get("ok"):
            url_reviews.append({"url": url, "hostname": res["hostname"], "verdict": res["verdict"]})

    has_high = any(f["severity"] == "high" for f in findings) or any(u["verdict"] == "high-risk" for u in url_reviews)
    has_mod = any(f["severity"] == "moderate" for f in findings) or any(u["verdict"] == "review" for u in url_reviews)
    verdict = "high-risk" if has_high else "review" if has_mod else "no-obvious-signals"

    return {
        "subject": subject,
        "from_domain": from_domain,
        "reply_to_domain": reply_to_domain,
        "return_path_domain": return_path_domain,
        "authentication": auth,
        "received_hop_count": len(received_hops),
        "verdict": verdict,
        "findings": findings,
        "urls": url_reviews,
    }
