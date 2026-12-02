from __future__ import annotations

import socket
import ssl
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from myrecon_community.scope import ensure_public_host


def _flatten_rdn(rdn_seq: Tuple[Any, ...]) -> Dict[str, str]:
    flat: Dict[str, str] = {}
    for item in rdn_seq or ():
        for k, v in item:
            flat[str(k)] = str(v)
    return flat


def parse_certificate_dict(
    cert: Dict[str, Any],
    protocol_version: Optional[str] = None,
    cipher: Optional[Tuple[str, str, int]] = None,
    now: Optional[datetime] = None,
) -> Dict[str, Any]:
    ref_now = now or datetime.now(timezone.utc)
    subject = _flatten_rdn(cert.get("subject") or ())
    issuer = _flatten_rdn(cert.get("issuer") or ())
    sans = [str(val) for typ, val in (cert.get("subjectAltName") or ()) if str(typ).upper() == "DNS"]

    not_before = str(cert.get("notBefore") or "")
    not_after = str(cert.get("notAfter") or "")
    days_remaining: Optional[int] = None
    expired = False
    if not_after:
        for fmt in ("%b %d %H:%M:%S %Y %Z", "%Y-%m-%dT%H:%M:%SZ"):
            try:
                expiry_dt = datetime.strptime(not_after, fmt).replace(tzinfo=timezone.utc)
                days_remaining = (expiry_dt - ref_now).days
                expired = expiry_dt < ref_now
                break
            except ValueError:
                continue

    findings: List[Dict[str, str]] = []
    if expired:
        findings.append(
            {
                "id": "tls-cert-expired",
                "severity": "high",
                "title": "TLS certificate is expired",
                "detail": f"Certificate expired on {not_after}.",
            }
        )
    elif days_remaining is not None and days_remaining <= 14:
        findings.append(
            {
                "id": "tls-cert-expiring-soon",
                "severity": "moderate",
                "title": f"TLS certificate expires in {days_remaining} day(s)",
                "detail": f"Certificate notAfter is {not_after}. Renew before expiration.",
            }
        )
    if protocol_version and protocol_version in ("TLSv1", "TLSv1.1", "SSLv3"):
        findings.append(
            {
                "id": "tls-legacy-protocol",
                "severity": "high",
                "title": f"Legacy TLS protocol negotiated ({protocol_version})",
                "detail": "Prefer TLS 1.2 or TLS 1.3.",
            }
        )

    return {
        "subject": subject,
        "issuer": issuer,
        "san": sans,
        "not_before": not_before,
        "not_after": not_after,
        "days_remaining": days_remaining,
        "expired": expired,
        "protocol_version": protocol_version,
        "cipher": cipher[0] if cipher else None,
        "findings": findings,
    }


def inspect_tls(
    host: str,
    port: int = 443,
    timeout: float = 8.0,
    allow_private: bool = False,
) -> Dict[str, Any]:
    cleaned_host = (host or "").strip().strip("[]")
    if not cleaned_host:
        raise ValueError("Provide a valid hostname or IP address.")
    if isinstance(port, bool) or not isinstance(port, int) or port < 1 or port > 65535:
        raise ValueError("Provide a valid TCP port between 1 and 65535.")
    if not allow_private:
        ensure_public_host(cleaned_host)
    ctx = ssl.create_default_context()
    with socket.create_connection((cleaned_host, port), timeout=timeout) as raw_sock:
        with ctx.wrap_socket(raw_sock, server_hostname=cleaned_host) as tls_sock:
            cert = tls_sock.getpeercert() or {}
            report = parse_certificate_dict(
                cert,
                protocol_version=tls_sock.version(),
                cipher=tls_sock.cipher(),
            )
            report["host"] = cleaned_host
            report["port"] = port
            return report
