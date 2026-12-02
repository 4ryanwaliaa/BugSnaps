from __future__ import annotations

import copy
import hashlib
import json
import socket
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Sequence

from endpointradar_edr.rules import SEVERITY_RANK, Finding, compute_risk_score, sort_findings

SARIF_LEVEL_MAP: Dict[str, str] = {
    "CRITICAL": "error",
    "HIGH": "error",
    "MEDIUM": "warning",
    "LOW": "note",
    "INFO": "note",
}


def _detect_primary_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.settimeout(0.2)
            sock.connect(("192.0.2.1", 80))
            ip_addr = sock.getsockname()[0]
            if ip_addr:
                return ip_addr
    except OSError:
        pass
    try:
        return socket.gethostbyname(socket.gethostname())
    except OSError:
        return "127.0.0.1"


def _device_id(hostname: str) -> str:
    raw = f"{hostname}:{uuid.getnode()}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def build_scan_report(
    posture: Dict[str, Any],
    findings: Sequence[Finding],
    warnings: Sequence[str],
    processes: Sequence[Dict[str, Any]] = (),
    listeners: Sequence[Dict[str, Any]] = (),
    persistence_entries: Sequence[Dict[str, Any]] = (),
    fim_summary: Optional[Dict[str, Any]] = None,
    hostname: Optional[str] = None,
    target_ip: Optional[str] = None,
) -> Dict[str, Any]:
    host = hostname or socket.gethostname() or "unknown-host"
    ip_addr = target_ip or _detect_primary_ip()
    ordered_findings = sort_findings(findings)
    risk_score, risk_level = compute_risk_score(ordered_findings)

    edr_alerts = [f.to_vulnerability() for f in ordered_findings if f.category != "posture"]

    return {
        "hostname": host,
        "device_id": _device_id(host),
        "target_ip": ip_addr,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "connection_status": "Local Scan",
        "last_scan_at": datetime.now(timezone.utc).isoformat(),
        "warnings": list(dict.fromkeys(w for w in warnings if w)),
        "vulnerabilities": [f.to_vulnerability() for f in ordered_findings],
        "antivirus": posture.get("antivirus") or {"status": "Unknown"},
        "firewall": posture.get("firewall")
        or {
            "profiles": {
                "Domain": {"state": "Unknown"},
                "Private": {"state": "Unknown"},
                "Public": {"state": "Unknown"},
            }
        },
        "patches": posture.get("patches") or {"days_since_last_patch": None, "hotfix_count": 0},
        "device_protection": posture.get("device_protection")
        or {
            "secure_boot": {"state": "unknown"},
            "system_drive_encryption": {"state": "unknown"},
        },
        "posture_checks": posture.get("posture_checks") or {},
        "edr_telemetry": {
            "processes_sampled": len(processes),
            "suspicious_processes": sum(1 for f in ordered_findings if f.category == "process"),
            "edr_alerts": edr_alerts[:100],
            "network_listeners": list(listeners)[:150],
            "persistence_entries": list(persistence_entries)[:100],
            "fim_summary": fim_summary,
        },
    }


def _utf8_len(text: str) -> int:
    return len(text.encode("utf-8"))


def _dump_compact(payload: Dict[str, Any]) -> str:
    return json.dumps(payload, indent=None, separators=(",", ":"), ensure_ascii=False)


def _append_warning(payload: Dict[str, Any], message: str) -> None:
    warnings = list(payload.get("warnings") or [])
    if message not in warnings:
        warnings.append(message)
    payload["warnings"] = warnings


def _truncate_str(value: Any, limit: int) -> Any:
    if isinstance(value, str) and len(value) > limit:
        return value[: max(0, limit - 3)] + "..."
    return value


def _truncate_evidence(evidence: Any, max_str_len: int = 100) -> Any:
    if not isinstance(evidence, dict):
        return evidence
    return {key: _truncate_str(val, max_str_len) for key, val in evidence.items()}


def _compact_warnings_list(warnings: Sequence[Any], notices: Sequence[str], warnings_cap: int) -> List[str]:
    notice_set = set(notices)
    seen: set = set()
    non_notices: List[str] = []
    kept_notices: List[str] = []

    for raw in warnings:
        if not raw:
            continue
        text = str(raw)
        if text in notice_set:
            if text not in seen:
                seen.add(text)
                kept_notices.append(text)
            continue
        short = _truncate_str(text, 200)
        if short not in seen:
            seen.add(short)
            non_notices.append(short)

    for notice in notices:
        if notice and notice not in seen:
            seen.add(notice)
            kept_notices.append(notice)

    trim_notice = "Earlier warnings trimmed to fit byte budget."
    selected_reversed: List[str] = []
    # Reserve space for kept_notices and trim_notice if trimming happens
    base_bytes = _utf8_len(json.dumps(kept_notices, separators=(",", ":"), ensure_ascii=False))
    trim_overhead = _utf8_len(json.dumps([trim_notice], separators=(",", ":"), ensure_ascii=False))

    running_bytes = base_bytes
    trimmed = False
    for msg in reversed(non_notices):
        msg_bytes = _utf8_len(json.dumps(msg, ensure_ascii=False)) + 1
        budget = warnings_cap - (trim_overhead if trimmed or len(selected_reversed) + 1 < len(non_notices) else 0)
        if running_bytes + msg_bytes <= budget:
            selected_reversed.append(msg)
            running_bytes += msg_bytes
        else:
            trimmed = True

    result = list(reversed(selected_reversed))
    if trimmed and trim_notice not in seen:
        if _utf8_len(json.dumps(result + [trim_notice] + kept_notices, separators=(",", ":"), ensure_ascii=False)) <= warnings_cap:
            result.append(trim_notice)
    result.extend(kept_notices)
    return result


def _compact_posture_metadata(payload: Dict[str, Any]) -> None:
    av = payload.get("antivirus")
    if isinstance(av, dict):
        compact_av: Dict[str, Any] = {"status": _truncate_str(str(av.get("status") or "Unknown"), 64)}
        if "defender_tamper_protection" in av:
            compact_av["defender_tamper_protection"] = av.get("defender_tamper_protection")
        payload["antivirus"] = compact_av
    elif av is not None:
        payload["antivirus"] = {"status": "Unknown"}

    fw = payload.get("firewall")
    if isinstance(fw, dict):
        raw_profiles = fw.get("profiles") if isinstance(fw.get("profiles"), dict) else {}
        compact_profiles: Dict[str, Dict[str, Any]] = {}
        for pname in ("Domain", "Private", "Public"):
            pinfo = raw_profiles.get(pname)
            state = pinfo.get("state", "Unknown") if isinstance(pinfo, dict) else "Unknown"
            compact_profiles[pname] = {"state": _truncate_str(str(state or "Unknown"), 32)}
        payload["firewall"] = {"profiles": compact_profiles}
    elif fw is not None:
        payload["firewall"] = {
            "profiles": {
                "Domain": {"state": "Unknown"},
                "Private": {"state": "Unknown"},
                "Public": {"state": "Unknown"},
            }
        }

    patches = payload.get("patches")
    if isinstance(patches, dict):
        payload["patches"] = {
            "days_since_last_patch": patches.get("days_since_last_patch"),
            "hotfix_count": patches.get("hotfix_count", 0),
        }
    elif patches is not None:
        payload["patches"] = {"days_since_last_patch": None, "hotfix_count": 0}

    dp = payload.get("device_protection")
    if isinstance(dp, dict):
        sb = dp.get("secure_boot") if isinstance(dp.get("secure_boot"), dict) else {}
        sde = dp.get("system_drive_encryption") if isinstance(dp.get("system_drive_encryption"), dict) else {}
        payload["device_protection"] = {
            "secure_boot": {"state": _truncate_str(str(sb.get("state") or "unknown"), 32)},
            "system_drive_encryption": {"state": _truncate_str(str(sde.get("state") or "unknown"), 32)},
        }
    elif dp is not None:
        payload["device_protection"] = {
            "secure_boot": {"state": "unknown"},
            "system_drive_encryption": {"state": "unknown"},
        }


def to_json(report: Dict[str, Any], compact: bool = False, max_bytes: Optional[int] = None) -> str:
    if max_bytes is not None and (isinstance(max_bytes, bool) or not isinstance(max_bytes, int) or max_bytes <= 0):
        raise ValueError("max_bytes must be a positive integer.")

    indent = None if compact else 2
    separators = (",", ":") if compact else (", ", ": ")
    rendered = json.dumps(report, indent=indent, separators=separators, ensure_ascii=False)
    if max_bytes is None or _utf8_len(rendered) <= max_bytes:
        return rendered

    payload = copy.deepcopy(report)
    notices: List[str] = []

    # Stage 1: Compact JSON + slice edr_telemetry arrays
    telemetry = payload.get("edr_telemetry")
    if isinstance(telemetry, dict) and telemetry:
        telemetry["network_listeners"] = (telemetry.get("network_listeners") or [])[:25]
        telemetry["persistence_entries"] = (telemetry.get("persistence_entries") or [])[:25]
        telemetry["edr_alerts"] = (telemetry.get("edr_alerts") or [])[:40]
    rendered = _dump_compact(payload)
    if _utf8_len(rendered) <= max_bytes:
        return rendered

    # Stage 2: Normalize/clear edr_telemetry arrays & custom bloat
    telemetry = payload.get("edr_telemetry")
    if telemetry:
        if isinstance(telemetry, dict):
            payload["edr_telemetry"] = {
                "processes_sampled": telemetry.get("processes_sampled", 0),
                "suspicious_processes": telemetry.get("suspicious_processes", 0),
                "edr_alerts": [],
                "network_listeners": [],
                "persistence_entries": [],
                "fim_summary": None,
            }
        else:
            payload["edr_telemetry"] = {}
        telemetry_notice = f"Telemetry arrays trimmed to keep JSON output within {max_bytes} bytes."
        notices.append(telemetry_notice)
        _append_warning(payload, telemetry_notice)
    rendered = _dump_compact(payload)
    if _utf8_len(rendered) <= max_bytes:
        return rendered

    # Stage 3: Trim posture_checks, warnings, and bloated posture metadata BEFORE touching vulnerabilities
    if payload.get("posture_checks"):
        payload["posture_checks"] = {}
        posture_notice = f"Posture check details omitted to keep JSON output within {max_bytes} bytes."
        notices.append(posture_notice)
        _append_warning(payload, posture_notice)
        rendered = _dump_compact(payload)
        if _utf8_len(rendered) <= max_bytes:
            return rendered

    warnings_cap = min(4096, max(256, max_bytes // 10))
    if payload.get("warnings"):
        payload["warnings"] = _compact_warnings_list(payload.get("warnings") or [], notices, warnings_cap)
        rendered = _dump_compact(payload)
        if _utf8_len(rendered) <= max_bytes:
            return rendered

    _compact_posture_metadata(payload)
    rendered = _dump_compact(payload)
    if _utf8_len(rendered) <= max_bytes:
        return rendered

    # Stage 4: Sort vulnerabilities by SEVERITY_RANK upfront & truncate verbose finding fields
    raw_vulns = [dict(item) if isinstance(item, dict) else {"title": str(item), "severity": "INFO"} for item in (payload.get("vulnerabilities") or [])]
    indexed_vulns = sorted(
        enumerate(raw_vulns),
        key=lambda pair: (SEVERITY_RANK.get(str(pair[1].get("severity") or "INFO").upper(), 99), pair[0]),
    )
    vulns = [pair[1] for pair in indexed_vulns]

    if vulns:
        # 4a: Truncate evidence, description, fix
        for item in vulns:
            if "evidence" in item:
                item["evidence"] = _truncate_evidence(item.get("evidence"), max_str_len=100)
            for text_key, limit in (("description", 240), ("fix", 200)):
                if text_key in item:
                    item[text_key] = _truncate_str(item.get(text_key), limit)
        payload["vulnerabilities"] = vulns
        rendered = _dump_compact(payload)
        if _utf8_len(rendered) <= max_bytes:
            return rendered

        # 4b: Pop evidence
        for item in vulns:
            item.pop("evidence", None)
        payload["vulnerabilities"] = vulns
        rendered = _dump_compact(payload)
        if _utf8_len(rendered) <= max_bytes:
            return rendered

        # 4c: Strip non-essential extra keys and tighten title/description/fix
        essential_keys = ("title", "severity", "description", "fix", "rule_id", "category", "mitre_attack")
        tightened: List[Dict[str, Any]] = []
        for item in vulns:
            slim: Dict[str, Any] = {}
            for key in essential_keys:
                if key in item:
                    slim[key] = item[key]
            if "title" in slim:
                slim["title"] = _truncate_str(slim.get("title"), 200)
            if "description" in slim:
                slim["description"] = _truncate_str(slim.get("description"), 160)
            if "fix" in slim:
                slim["fix"] = _truncate_str(slim.get("fix"), 160)
            tightened.append(slim)
        vulns = tightened
        payload["vulnerabilities"] = vulns
        rendered = _dump_compact(payload)
        if _utf8_len(rendered) <= max_bytes:
            return rendered

        # Stage 5: Shed non-notice warnings if they would crowd out findings
        if payload.get("warnings"):
            payload["warnings"] = list(dict.fromkeys(notices))
            rendered = _dump_compact(payload)
            if _utf8_len(rendered) <= max_bytes:
                return rendered

        # Stage 6: Binary search on severity-sorted vulns[:mid]
        total_vulns = len(vulns)
        trunc_msg = f"Truncated lowest-severity findings to keep JSON output within {max_bytes} bytes."
        base_warnings = [w for w in (payload.get("warnings") or []) if w != trunc_msg]

        low, high = 0, total_vulns
        best_k = 0
        while low <= high:
            mid = (low + high) // 2
            payload["vulnerabilities"] = vulns[:mid]
            payload["warnings"] = base_warnings + [trunc_msg]
            candidate = _dump_compact(payload)
            if _utf8_len(candidate) <= max_bytes:
                best_k = mid
                low = mid + 1
            else:
                high = mid - 1

        payload["vulnerabilities"] = vulns[:best_k]
        exact_msg = f"Truncated output to {best_k} of {total_vulns} findings to stay within {max_bytes} bytes."
        payload["warnings"] = base_warnings + [exact_msg]
        rendered = _dump_compact(payload)
        if _utf8_len(rendered) > max_bytes:
            payload["warnings"] = base_warnings + [trunc_msg]
            rendered = _dump_compact(payload)
        if _utf8_len(rendered) <= max_bytes:
            return rendered

    # Stage 7: Final safety net & hard cap enforcement
    while _utf8_len(rendered) > max_bytes and payload.get("warnings"):
        payload["warnings"] = payload["warnings"][1:]
        rendered = _dump_compact(payload)
    while _utf8_len(rendered) > max_bytes and payload.get("vulnerabilities"):
        payload["vulnerabilities"] = payload["vulnerabilities"][:-1]
        rendered = _dump_compact(payload)

    if not payload.get("vulnerabilities") and not payload.get("warnings") and _utf8_len(rendered) > max_bytes:
        for optional_key in (
            "edr_telemetry",
            "posture_checks",
            "device_protection",
            "patches",
            "connection_status",
            "device_id",
            "target_ip",
            "antivirus",
            "firewall",
            "risk_score",
            "risk_level",
        ):
            if optional_key in payload:
                payload.pop(optional_key, None)
                rendered = _dump_compact(payload)
                if _utf8_len(rendered) <= max_bytes:
                    break

    if _utf8_len(rendered) > max_bytes:
        raise ValueError(f"Cannot compact scan report within max_bytes={max_bytes}.")

    return rendered


def to_sarif(report: Dict[str, Any], version: str = "0.1.0") -> str:
    vulns = report.get("vulnerabilities") or []
    rules_map: Dict[str, Dict[str, Any]] = {}
    results: List[Dict[str, Any]] = []
    hostname = str(report.get("hostname") or "localhost")

    for idx, vuln in enumerate(vulns, 1):
        rule_id = str(vuln.get("rule_id") or f"ER-FINDING-{idx:03d}")
        severity = str(vuln.get("severity") or "INFO").upper()
        level = SARIF_LEVEL_MAP.get(severity, "note")
        title = str(vuln.get("title") or "EndpointRadar finding")
        desc = str(vuln.get("description") or title)
        fix = str(vuln.get("fix") or "")

        if rule_id not in rules_map:
            tags = ["security", "edr"]
            if vuln.get("mitre_attack"):
                tags.append(str(vuln["mitre_attack"]))
            rules_map[rule_id] = {
                "id": rule_id,
                "name": rule_id.replace("-", "_"),
                "shortDescription": {"text": title},
                "fullDescription": {"text": desc},
                "help": {"text": fix},
                "defaultConfiguration": {"level": level},
                "properties": {"tags": tags},
            }

        evidence = vuln.get("evidence") or {}
        artifact_uri = str(
            evidence.get("path")
            or evidence.get("executable_path")
            or evidence.get("location")
            or f"host://{hostname}"
        )
        results.append(
            {
                "ruleId": rule_id,
                "level": level,
                "message": {"text": f"{title}. {desc}".strip()},
                "locations": [
                    {
                        "physicalLocation": {
                            "artifactLocation": {"uri": artifact_uri},
                        }
                    }
                ],
                "properties": {
                    "severity": severity,
                    "category": vuln.get("category", "edr"),
                    "mitre_attack": vuln.get("mitre_attack", ""),
                    "hostname": hostname,
                    "evidence": evidence,
                },
            }
        )

    sarif_doc = {
        "$schema": "https://json.schemastore.org/sarif-2.1.0.json",
        "version": "2.1.0",
        "runs": [
            {
                "tool": {
                    "driver": {
                        "name": "EndpointRadar EDR",
                        "version": version,
                        "informationUri": "https://bugsnaps.in/endpointradar",
                        "rules": list(rules_map.values()),
                    }
                },
                "results": results,
            }
        ],
    }
    return json.dumps(sarif_doc, indent=2, ensure_ascii=False)


def to_text(report: Dict[str, Any]) -> str:
    lines: List[str] = [
        f"EndpointRadar EDR Scan Report — {report.get('hostname')} ({report.get('target_ip')})",
        f"Scan Time: {report.get('last_scan_at')} | Risk: {report.get('risk_level')} ({report.get('risk_score')}/100)",
        "-" * 72,
    ]
    av = report.get("antivirus") or {}
    fw = ((report.get("firewall") or {}).get("profiles")) or {}
    fw_summary = ", ".join(f"{k}={v.get('state', 'Unknown')}" for k, v in fw.items() if isinstance(v, dict))
    lines.append(f"Antivirus: {av.get('status', 'Unknown')} | Firewall: {fw_summary}")

    telemetry = report.get("edr_telemetry") or {}
    lines.append(
        f"Telemetry: {telemetry.get('processes_sampled', 0)} processes, "
        f"{len(telemetry.get('network_listeners') or [])} listeners, "
        f"{len(telemetry.get('persistence_entries') or [])} persistence entries"
    )
    vulns = report.get("vulnerabilities") or []
    lines.append(f"Findings ({len(vulns)}):")
    if not vulns:
        lines.append("  [OK] No findings flagged by local rules.")
    else:
        for item in vulns:
            lines.append(f"  [{item.get('severity', 'INFO')}] {item.get('title')}")
    warnings = report.get("warnings") or []
    if warnings:
        lines.append("Visibility Warnings:")
        for w in warnings:
            lines.append(f"  - {w}")
    return "\n".join(lines)
