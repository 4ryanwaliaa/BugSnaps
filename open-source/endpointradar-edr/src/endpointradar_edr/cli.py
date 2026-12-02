from __future__ import annotations

import argparse
import json
import sys
from typing import Any, Dict, List, Optional, Sequence

from endpointradar_edr.exporters import build_scan_report, to_json, to_sarif, to_text
from endpointradar_edr.file_integrity import create_baseline, load_baseline, save_baseline, verify_baseline
from endpointradar_edr.host_posture import collect_host_posture
from endpointradar_edr.network_posture import collect_network_listeners
from endpointradar_edr.persistence import collect_persistence
from endpointradar_edr.process_monitor import collect_processes
from endpointradar_edr.rules import SEVERITY_RANK, Finding


def run_full_scan(fim_baseline_path: Optional[str] = None) -> Dict[str, Any]:
    if fim_baseline_path is not None and not fim_baseline_path.strip():
        raise ValueError("FIM baseline path must not be empty.")

    all_warnings: List[str] = []
    all_findings: List[Finding] = []

    processes, proc_findings, proc_warnings = collect_processes()
    all_findings.extend(proc_findings)
    all_warnings.extend(proc_warnings)

    pid_map = {p["pid"]: str(p.get("name") or "") for p in processes if isinstance(p.get("pid"), int)}
    listeners, net_findings, net_warnings = collect_network_listeners(pid_name_map=pid_map)
    all_findings.extend(net_findings)
    all_warnings.extend(net_warnings)

    persistence_entries, pers_findings, pers_warnings = collect_persistence()
    all_findings.extend(pers_findings)
    all_warnings.extend(pers_warnings)

    posture, post_findings, post_warnings = collect_host_posture()
    all_findings.extend(post_findings)
    all_warnings.extend(post_warnings)

    fim_summary: Optional[Dict[str, Any]] = None
    if fim_baseline_path:
        baseline = load_baseline(fim_baseline_path)
        fim_summary, fim_findings, fim_warnings = verify_baseline(baseline)
        all_findings.extend(fim_findings)
        all_warnings.extend(fim_warnings)

    return build_scan_report(
        posture=posture,
        findings=all_findings,
        warnings=all_warnings,
        processes=processes,
        listeners=listeners,
        persistence_entries=persistence_entries,
        fim_summary=fim_summary,
    )


def _write_output(content: str, output_path: Optional[str], quiet: bool = False) -> None:
    if output_path is not None:
        if not output_path.strip():
            raise ValueError("Output path must not be empty.")
        with open(output_path, "w", encoding="utf-8") as fh:
            fh.write(content)
        if not quiet:
            print(f"Wrote output to {output_path}")
    else:
        print(content)


def _should_fail(findings: Sequence[Dict[str, Any]], fail_on: Optional[str]) -> bool:
    if not fail_on:
        return False
    threshold = SEVERITY_RANK.get(fail_on.upper())
    if threshold is None:
        return False
    for item in findings:
        sev = str(item.get("severity") or "INFO").upper()
        if SEVERITY_RANK.get(sev, 99) <= threshold:
            return True
    return False


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="endpointradar-edr",
        description="EndpointRadar EDR — local Apache-2.0 endpoint detection, telemetry, and posture scanner.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    scan_p = sub.add_parser("scan", help="Run a full local EDR & posture scan.")
    scan_p.add_argument("-f", "--format", choices=("json", "sarif", "text"), default="text")
    scan_p.add_argument("-o", "--output", default=None, help="Output file path.")
    scan_p.add_argument("--no-save", action="store_true", help="Compatible agent flag; compact output when paired with --output.")
    scan_p.add_argument("-q", "--quiet", action="store_true", help="Suppress console confirmation.")
    scan_p.add_argument("--fim-baseline", default=None, help="Optional SHA-256 FIM baseline JSON to verify.")
    scan_p.add_argument("--fail-on", choices=("critical", "high", "medium", "low", "info"), default=None)

    proc_p = sub.add_parser("processes", help="Inspect running processes and LOLBin rules.")
    proc_p.add_argument("-f", "--format", choices=("json", "text"), default="text")
    proc_p.add_argument("--suspicious-only", action="store_true")

    net_p = sub.add_parser("network", help="Inspect listening sockets and risky ports.")
    net_p.add_argument("-f", "--format", choices=("json", "text"), default="text")

    pers_p = sub.add_parser("persistence", help="Inspect startup and scheduled persistence entries.")
    pers_p.add_argument("-f", "--format", choices=("json", "text"), default="text")

    post_p = sub.add_parser("posture", help="Inspect antivirus, firewall, patches, and device protection.")
    post_p.add_argument("-f", "--format", choices=("json", "text"), default="text")

    fim_p = sub.add_parser("fim", help="File Integrity Monitoring (SHA-256 baseline init & check).")
    fim_sub = fim_p.add_subparsers(dest="fim_action", required=True)

    fim_init = fim_sub.add_parser("init", help="Create a SHA-256 baseline.")
    fim_init.add_argument("--paths", nargs="+", required=True, help="Files or directories to hash.")
    fim_init.add_argument("--baseline", required=True, help="Output baseline JSON path.")
    fim_init.add_argument("--no-recursive", action="store_true")

    fim_check = fim_sub.add_parser("check", help="Check current files against a SHA-256 baseline.")
    fim_check.add_argument("--baseline", required=True, help="Baseline JSON path.")
    fim_check.add_argument("-f", "--format", choices=("json", "text"), default="text")
    fim_check.add_argument("--fail-on-drift", action="store_true")

    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        if args.command == "scan":
            if args.fim_baseline is not None and not args.fim_baseline.strip():
                raise ValueError("FIM baseline path must not be empty.")
            if args.output is not None and not args.output.strip():
                raise ValueError("Output path must not be empty.")
            report = run_full_scan(fim_baseline_path=args.fim_baseline)
            if args.format == "json":
                content = to_json(report, compact=bool(args.no_save), max_bytes=120000 if args.no_save else None)
            elif args.format == "sarif":
                content = to_sarif(report)
            else:
                content = to_text(report)
            _write_output(content, args.output, quiet=args.quiet)
            return 2 if _should_fail(report.get("vulnerabilities") or [], args.fail_on) else 0

        if args.command == "processes":
            processes, findings, warnings = collect_processes()
            if args.format == "json":
                payload = {
                    "processes": [] if args.suspicious_only else processes,
                    "alerts": [f.to_vulnerability() for f in findings],
                    "warnings": warnings,
                }
                print(json.dumps(payload, indent=2))
            else:
                print(f"Processes sampled: {len(processes)} | Alerts: {len(findings)}")
                for f in findings:
                    print(f"  [{f.severity}] {f.title}")
                if not args.suspicious_only:
                    for p in processes[:25]:
                        print(f"  PID {p.get('pid')} {p.get('name')} {str(p.get('command_line') or '')[:90]}")
            return 0

        if args.command == "network":
            listeners, findings, warnings = collect_network_listeners()
            if args.format == "json":
                print(
                    json.dumps(
                        {
                            "listeners": listeners,
                            "findings": [f.to_vulnerability() for f in findings],
                            "warnings": warnings,
                        },
                        indent=2,
                    )
                )
            else:
                print(f"Listening sockets: {len(listeners)} | Risky findings: {len(findings)}")
                for f in findings:
                    print(f"  [{f.severity}] {f.title}")
            return 0

        if args.command == "persistence":
            entries, findings, warnings = collect_persistence()
            if args.format == "json":
                print(
                    json.dumps(
                        {
                            "entries": entries,
                            "findings": [f.to_vulnerability() for f in findings],
                            "warnings": warnings,
                        },
                        indent=2,
                    )
                )
            else:
                print(f"Persistence entries: {len(entries)} | Suspicious findings: {len(findings)}")
                for f in findings:
                    print(f"  [{f.severity}] {f.title}")
            return 0

        if args.command == "posture":
            posture, findings, warnings = collect_host_posture()
            if args.format == "json":
                print(
                    json.dumps(
                        {
                            "posture": posture,
                            "findings": [f.to_vulnerability() for f in findings],
                            "warnings": warnings,
                        },
                        indent=2,
                    )
                )
            else:
                print(f"OS: {posture.get('os_version')} | AV: {(posture.get('antivirus') or {}).get('status')}")
                for f in findings:
                    print(f"  [{f.severity}] {f.title}")
            return 0

        if args.command == "fim":
            if args.fim_action == "init":
                baseline = create_baseline(args.paths, recursive=not args.no_recursive)
                save_baseline(baseline, args.baseline)
                print(f"Saved FIM baseline ({baseline['file_count']} files) to {args.baseline}")
                return 0
            if args.fim_action == "check":
                baseline = load_baseline(args.baseline)
                summary, findings, warnings = verify_baseline(baseline)
                if args.format == "json":
                    print(
                        json.dumps(
                            {
                                "summary": summary,
                                "findings": [f.to_vulnerability() for f in findings],
                                "warnings": warnings,
                            },
                            indent=2,
                        )
                    )
                else:
                    print(f"FIM drift count: {summary['drift_count']} (baseline files: {summary['baseline_file_count']})")
                    for f in findings:
                        print(f"  [{f.severity}] {f.title}")
                has_drift = summary["drift_count"] > 0 or len(summary.get("unreadable") or []) > 0
                return 2 if (args.fail_on_drift and has_drift) else 0
    except (FileNotFoundError, json.JSONDecodeError, ValueError, OSError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    return 1


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())
