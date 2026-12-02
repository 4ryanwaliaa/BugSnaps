from __future__ import annotations

import json
import socket
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Sequence


def _normalize_domain(domain: str) -> str:
    if not isinstance(domain, str):
        raise ValueError("Provide a valid domain name.")
    cleaned = domain.strip().rstrip(".")
    if not cleaned or len(cleaned) > 253:
        raise ValueError("Provide a valid domain name.")
    if any(ch.isspace() or ord(ch) < 32 for ch in cleaned) or "://" in cleaned or any(ch in "/?#@:" for ch in cleaned):
        raise ValueError("Provide a valid domain name.")
    labels = cleaned.split(".")
    if any(not label or len(label) > 63 or label.startswith("-") or label.endswith("-") for label in labels):
        raise ValueError("Provide a valid domain name.")
    try:
        cleaned.encode("idna").decode("ascii")
    except UnicodeError as exc:
        raise ValueError("Provide a valid domain name.") from exc
    return cleaned.lower()


def _normalize_record_types(record_types: Sequence[str]) -> List[str]:
    if not record_types:
        raise ValueError("Provide at least one DNS record type.")
    normalized: List[str] = []
    for raw in record_types:
        cleaned = (raw or "").strip().upper() if isinstance(raw, str) else ""
        if not cleaned or not cleaned.isalnum():
            raise ValueError("Provide at least one DNS record type.")
        if cleaned not in normalized:
            normalized.append(cleaned)
    return normalized


def resolve_local_addresses(domain: str) -> Dict[str, List[str]]:
    normalized = _normalize_domain(domain)
    ipv4: List[str] = []
    ipv6: List[str] = []
    for family, _, _, _, sockaddr in socket.getaddrinfo(normalized, None):
        addr = sockaddr[0]
        if family == socket.AF_INET and addr not in ipv4:
            ipv4.append(addr)
        elif family == socket.AF_INET6 and addr not in ipv6:
            ipv6.append(addr)
    return {"A": ipv4, "AAAA": ipv6}


def parse_doh_json(payload: Dict[str, Any]) -> List[Dict[str, Any]]:
    answers = payload.get("Answer") or []
    records: List[Dict[str, Any]] = []
    for item in answers:
        if not isinstance(item, dict):
            continue
        records.append(
            {
                "name": str(item.get("name") or ""),
                "type": item.get("type"),
                "ttl": item.get("TTL"),
                "data": str(item.get("data") or ""),
            }
        )
    return records


def query_doh_records(domain: str, record_types: Sequence[str] = ("A", "AAAA", "MX", "TXT", "NS"), timeout: float = 6.0) -> Dict[str, Any]:
    normalized_domain = _normalize_domain(domain)
    normalized_types = _normalize_record_types(record_types)
    results: Dict[str, List[Dict[str, Any]]] = {}
    for rtype in normalized_types:
        qs = urllib.parse.urlencode({"name": normalized_domain, "type": rtype})
        req = urllib.request.Request(
            f"https://cloudflare-dns.com/dns-query?{qs}",
            headers={"Accept": "application/dns-json", "User-Agent": "MyRecon-Community/0.1"},
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        results[rtype] = parse_doh_json(payload)
    return {"domain": normalized_domain, "records": results}
