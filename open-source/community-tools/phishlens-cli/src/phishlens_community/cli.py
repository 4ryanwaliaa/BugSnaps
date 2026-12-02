from __future__ import annotations

import argparse
import json
import sys
from typing import Optional, Sequence

from phishlens_community.email_headers import inspect_eml_bytes
from phishlens_community.url_analyzer import analyze_phishing_message, analyze_phishing_url


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="phishlens-cli",
        description="PhishLens Community — local Apache-2.0 URL & email header inspector.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    url_p = sub.add_parser("inspect-url", help="Inspect a single URL locally without connecting.")
    url_p.add_argument("url")
    url_p.add_argument("--displayed-link", default="")
    url_p.add_argument("--message-text", default="")
    url_p.add_argument("-f", "--format", choices=("json", "text"), default="text")

    batch_p = sub.add_parser("inspect-batch", help="Inspect URLs from a newline-delimited file.")
    batch_p.add_argument("file", help="Path to file containing URLs (one per line).")
    batch_p.add_argument("-f", "--format", choices=("json", "text"), default="text")

    eml_p = sub.add_parser("inspect-eml", help="Inspect an offline RFC 5322 .eml file.")
    eml_p.add_argument("file", help="Path to .eml file.")
    eml_p.add_argument("-f", "--format", choices=("json", "text"), default="text")

    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    args = build_parser().parse_args(argv)

    try:
        if args.command == "inspect-url":
            if args.displayed_link or args.message_text:
                result = analyze_phishing_message(args.url, args.displayed_link, args.message_text)
            else:
                result = analyze_phishing_url(args.url)
            if args.format == "json":
                print(json.dumps(result, indent=2))
            else:
                if not result.get("ok"):
                    print(f"Error: {result.get('error')}", file=sys.stderr)
                    return 1
                print(f"Hostname: {result['hostname']} | Verdict: {result['verdict']}")
                for f in result["findings"]:
                    print(f"  [{f['severity'].upper()}] {f['title']}: {f['detail']}")
            return 0 if result.get("ok") else 1

        if args.command == "inspect-batch":
            if not args.file or not args.file.strip():
                raise ValueError("Input file path must not be empty.")
            results = []
            with open(args.file, "r", encoding="utf-8") as fh:
                for line in fh:
                    item = line.strip()
                    if not item or item.startswith("#"):
                        continue
                    results.append({"input": item, "result": analyze_phishing_url(item)})
            if args.format == "json":
                print(json.dumps({"count": len(results), "results": results}, indent=2))
            else:
                for entry in results:
                    res = entry["result"]
                    status = res.get("verdict") if res.get("ok") else f"error: {res.get('error')}"
                    print(f"{entry['input']} -> {status}")
            return 0

        if args.command == "inspect-eml":
            if not args.file or not args.file.strip():
                raise ValueError("Input file path must not be empty.")
            with open(args.file, "rb") as fh:
                report = inspect_eml_bytes(fh.read())
            if args.format == "json":
                print(json.dumps(report, indent=2))
            else:
                print(
                    f"Subject: {report['subject']} | From: {report['from_domain']} | "
                    f"Auth: {report['authentication']} | Verdict: {report['verdict']}"
                )
                for f in report["findings"]:
                    print(f"  [{f['severity'].upper()}] {f['title']}")
            return 0
    except (FileNotFoundError, OSError, UnicodeDecodeError, ValueError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    return 1


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())
