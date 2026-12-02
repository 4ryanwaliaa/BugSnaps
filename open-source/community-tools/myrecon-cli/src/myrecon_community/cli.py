from __future__ import annotations

import argparse
import http.client
import json
import sys
import urllib.error
from typing import Optional, Sequence

from myrecon_community.dns_records import (
    _normalize_domain,
    _normalize_record_types,
    query_doh_records,
    resolve_local_addresses,
)
from myrecon_community.http_headers import inspect_http_headers
from myrecon_community.scope import validate_scope
from myrecon_community.tls_inspector import inspect_tls


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="myrecon-cli",
        description="MyRecon Community — local Apache-2.0 scope guard, TLS, HTTP headers, and DNS helper.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    scope_p = sub.add_parser("check-scope", help="Validate whether a target is within authorized scope.")
    scope_p.add_argument("--target", required=True)
    scope_p.add_argument("--allow", nargs="*", default=[])
    scope_p.add_argument("--allow-cidr", nargs="*", default=[])
    scope_p.add_argument("--allow-private", action="store_true")
    scope_p.add_argument("-f", "--format", choices=("json", "text"), default="json")

    tls_p = sub.add_parser("inspect-tls", help="Inspect remote TLS certificate and negotiated protocol.")
    tls_p.add_argument("--host", required=True)
    tls_p.add_argument("--port", type=int, default=443)
    tls_p.add_argument("--allow-private", action="store_true")
    tls_p.add_argument("-f", "--format", choices=("json", "text"), default="json")

    hdr_p = sub.add_parser("inspect-headers", help="Inspect HTTP response security headers and CSP.")
    hdr_p.add_argument("--url", required=True)
    hdr_p.add_argument("--allow-private", action="store_true")
    hdr_p.add_argument("-f", "--format", choices=("json", "text"), default="json")

    dns_p = sub.add_parser("dns", help="Resolve DNS records locally or via Cloudflare DoH.")
    dns_p.add_argument("--domain", required=True)
    dns_p.add_argument("--types", nargs="*", default=["A", "AAAA", "TXT"])
    dns_p.add_argument("--local-only", action="store_true")
    dns_p.add_argument("-f", "--format", choices=("json", "text"), default="json")

    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    args = build_parser().parse_args(argv)

    try:
        if args.command == "check-scope":
            res = validate_scope(
                args.target,
                allow_domains=args.allow,
                allow_cidrs=args.allow_cidr,
                allow_private=args.allow_private,
            )
            if args.format == "json":
                print(json.dumps(res, indent=2))
            else:
                print(f"{res['host']} -> allowed={res['allowed']} ({res['reason']})")
            return 0 if res["allowed"] else 2

        if args.command == "inspect-tls":
            res = inspect_tls(args.host, port=args.port, allow_private=args.allow_private)
            print(json.dumps(res, indent=2))
            return 0

        if args.command == "inspect-headers":
            res = inspect_http_headers(args.url, allow_private=args.allow_private)
            print(json.dumps(res, indent=2))
            return 0

        if args.command == "dns":
            _normalize_record_types(args.types)
            if args.local_only:
                normalized_domain = _normalize_domain(args.domain)
                res = {"domain": normalized_domain, "records": resolve_local_addresses(normalized_domain)}
            else:
                res = query_doh_records(args.domain, record_types=args.types)
            print(json.dumps(res, indent=2))
            return 0
    except (ValueError, OSError, urllib.error.URLError, http.client.HTTPException, json.JSONDecodeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    return 1


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())
