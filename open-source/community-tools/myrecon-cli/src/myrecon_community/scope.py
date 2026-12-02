from __future__ import annotations

import ipaddress
import socket
from typing import Any, Dict, List, Optional, Sequence
from urllib.parse import urlparse


def is_private_or_reserved_ip(raw_ip: str) -> bool:
    cleaned = (raw_ip or "").strip().strip("[]")
    if "%" in cleaned:
        cleaned = cleaned.split("%", 1)[0]
    try:
        ip_obj = ipaddress.ip_address(cleaned)
    except ValueError:
        return False
    if isinstance(ip_obj, ipaddress.IPv6Address) and ip_obj.ipv4_mapped is not None:
        ip_obj = ip_obj.ipv4_mapped
    return bool(
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
    )


def ensure_public_host(host: str) -> None:
    cleaned = (host or "").strip().strip("[]").lower().rstrip(".")
    if not cleaned:
        raise ValueError("Provide a valid hostname or IP address.")
    if cleaned == "localhost" or cleaned.endswith(".local") or is_private_or_reserved_ip(cleaned):
        raise ValueError("Private/loopback host blocked unless --allow-private is specified.")
    try:
        resolved_ips = [info[4][0] for info in socket.getaddrinfo(cleaned, None)]
        if any(is_private_or_reserved_ip(ip) for ip in resolved_ips):
            raise ValueError("Target resolved to a private/loopback IP address.")
    except socket.gaierror:
        pass


def extract_target_host(target: str) -> str:
    cleaned = (target or "").strip()
    if not cleaned:
        return ""
    if "://" in cleaned:
        parsed = urlparse(cleaned)
        return (parsed.hostname or "").lower().rstrip(".")
    # Strip path/query/fragment and optional userinfo before host[:port] parsing
    cleaned = cleaned.split("/", 1)[0].split("?", 1)[0].split("#", 1)[0]
    if "@" in cleaned:
        cleaned = cleaned.rsplit("@", 1)[1]
    if not cleaned:
        return ""
    # host[:port] or plain host/IP
    if cleaned.startswith("["):
        end = cleaned.find("]")
        if end != -1:
            return cleaned[1:end].lower()
    if ":" in cleaned and cleaned.count(":") == 1:
        return cleaned.split(":", 1)[0].lower().rstrip(".")
    return cleaned.lower().rstrip(".")


def validate_scope(
    target: str,
    allow_domains: Sequence[str] = (),
    allow_cidrs: Sequence[str] = (),
    allow_private: bool = False,
) -> Dict[str, Any]:
    host = extract_target_host(target)
    if not host:
        return {"allowed": False, "target": target, "host": "", "reason": "Empty target or missing hostname."}

    if not allow_private:
        if host == "localhost" or host.endswith(".local"):
            return {"allowed": False, "target": target, "host": host, "reason": "Localhost/mDNS host blocked by default."}
        if is_private_or_reserved_ip(host):
            return {
                "allowed": False,
                "target": target,
                "host": host,
                "reason": "Private, loopback, or reserved IP address blocked by default.",
            }

    normalized_domains = [
        norm
        for d in allow_domains
        for norm in ((d or "").strip().lower().lstrip("*.").rstrip("."),)
        if norm
    ]
    normalized_cidrs = [c.strip() for c in allow_cidrs if isinstance(c, str) and c.strip()]

    try:
        ip_obj = ipaddress.ip_address(host)
        if normalized_cidrs:
            for cidr in normalized_cidrs:
                try:
                    network = ipaddress.ip_network(cidr, strict=False)
                except ValueError:
                    continue
                if ip_obj in network:
                    return {
                        "allowed": True,
                        "target": target,
                        "host": host,
                        "matched_rule": str(network),
                        "reason": "Matched authorized CIDR allowlist.",
                    }
            return {
                "allowed": False,
                "target": target,
                "host": host,
                "reason": "IP address is outside authorized CIDR allowlist.",
            }
        if normalized_domains:
            if any(host == d for d in normalized_domains):
                return {
                    "allowed": True,
                    "target": target,
                    "host": host,
                    "matched_rule": host,
                    "reason": "Exact IP matched allowlist.",
                }
            return {
                "allowed": False,
                "target": target,
                "host": host,
                "reason": "IP target not present in allowlist.",
            }
        return {"allowed": True, "target": target, "host": host, "matched_rule": "public-ip", "reason": "Valid non-private IP."}
    except ValueError:
        pass

    if not normalized_domains and not normalized_cidrs:
        return {
            "allowed": False,
            "target": target,
            "host": host,
            "reason": "At least one authorized --allow domain or CIDR is required.",
        }

    for allowed_domain in normalized_domains:
        if host == allowed_domain or host.endswith(f".{allowed_domain}"):
            return {
                "allowed": True,
                "target": target,
                "host": host,
                "matched_rule": allowed_domain,
                "reason": "Hostname is within authorized domain scope.",
            }

    return {
        "allowed": False,
        "target": target,
        "host": host,
        "reason": f"Hostname '{host}' is outside authorized domain scope.",
    }
