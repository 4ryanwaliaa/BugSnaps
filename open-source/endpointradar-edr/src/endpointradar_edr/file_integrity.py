from __future__ import annotations

import hashlib
import json
import os
import stat
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Sequence, Tuple

from endpointradar_edr.rules import Finding


def _sha256_file(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        while True:
            chunk = fh.read(65536)
            if not chunk:
                break
            digest.update(chunk)
    return digest.hexdigest()


def _validate_target_paths(paths: Sequence[str]) -> List[str]:
    if not paths:
        raise ValueError("Provide at least one file or directory path.")
    abs_paths: List[str] = []
    for raw_path in paths:
        if not isinstance(raw_path, str) or not raw_path.strip():
            raise ValueError("Target paths must not be empty or whitespace.")
        abs_paths.append(os.path.abspath(raw_path))
    return abs_paths


def _iter_target_files(paths: Sequence[str], recursive: bool = True, max_files: int = 10000) -> List[str]:
    collected: List[str] = []
    seen: set = set()
    for abs_path in _validate_target_paths(paths):
        if os.path.isfile(abs_path):
            if abs_path not in seen:
                seen.add(abs_path)
                collected.append(abs_path)
        elif os.path.isdir(abs_path):
            if recursive:
                for root, _, files in os.walk(abs_path):
                    for fname in sorted(files):
                        fpath = os.path.join(root, fname)
                        if fpath not in seen:
                            seen.add(fpath)
                            collected.append(fpath)
                        if len(collected) >= max_files:
                            return sorted(collected)
            else:
                for fname in sorted(os.listdir(abs_path)):
                    fpath = os.path.join(abs_path, fname)
                    if os.path.isfile(fpath) and fpath not in seen:
                        seen.add(fpath)
                        collected.append(fpath)
                    if len(collected) >= max_files:
                        return sorted(collected)
        if len(collected) >= max_files:
            break
    return sorted(collected)


def create_baseline(
    paths: Sequence[str],
    recursive: bool = True,
    max_files: int = 10000,
) -> Dict[str, Any]:
    files_map: Dict[str, Dict[str, Any]] = {}
    warnings: List[str] = []
    roots = _validate_target_paths(paths)
    missing = [raw for raw, resolved in zip(paths, roots) if not os.path.exists(resolved)]
    if missing:
        raise ValueError(f"Target path does not exist: {missing[0]}")
    for fpath in _iter_target_files(roots, recursive=recursive, max_files=max_files):
        try:
            st = os.stat(fpath)
            files_map[fpath] = {
                "sha256": _sha256_file(fpath),
                "size": int(st.st_size),
                "mtime_ns": int(getattr(st, "st_mtime_ns", int(st.st_mtime * 1_000_000_000))),
                "mode": stat.S_IMODE(st.st_mode),
            }
        except OSError as exc:
            warnings.append(f"Unreadable during FIM baseline creation: {fpath} ({exc})")

    return {
        "schema": "endpointradar-fim/v1",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "roots": roots,
        "recursive": recursive,
        "file_count": len(files_map),
        "files": files_map,
        "warnings": warnings,
    }


def save_baseline(baseline: Dict[str, Any], output_path: str) -> None:
    if not isinstance(output_path, str) or not output_path.strip():
        raise ValueError("Baseline output path must not be empty.")
    parent = os.path.dirname(os.path.abspath(output_path))
    if parent:
        os.makedirs(parent, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as fh:
        json.dump(baseline, fh, indent=2, sort_keys=True)


def load_baseline(baseline_path: str) -> Dict[str, Any]:
    if not isinstance(baseline_path, str) or not baseline_path.strip():
        raise ValueError("Baseline path must not be empty.")
    with open(baseline_path, "r", encoding="utf-8") as fh:
        data = json.load(fh)
    if not isinstance(data, dict) or not isinstance(data.get("files"), dict):
        raise ValueError("Invalid EndpointRadar FIM baseline file.")
    return data


def verify_baseline(baseline: Dict[str, Any]) -> Tuple[Dict[str, Any], List[Finding], List[str]]:
    expected_files: Dict[str, Dict[str, Any]] = baseline.get("files") or {}
    roots: List[str] = list(baseline.get("roots") or [])
    recursive = bool(baseline.get("recursive", True))

    added: List[str] = []
    modified: List[str] = []
    deleted: List[str] = []
    permission_changed: List[str] = []
    unreadable: List[str] = []
    warnings: List[str] = []
    findings: List[Finding] = []

    current_paths: set = set()
    if roots:
        for fpath in _iter_target_files(roots, recursive=recursive):
            current_paths.add(fpath)

    for fpath, expected in expected_files.items():
        if not os.path.exists(fpath):
            deleted.append(fpath)
            findings.append(
                Finding(
                    rule_id="ER-FIM-002",
                    title=f"Baseline file deleted: {os.path.basename(fpath)}",
                    severity="HIGH",
                    description=f"Monitored file '{fpath}' is missing compared to the SHA-256 baseline.",
                    fix="Verify whether an authorized update removed the file; otherwise restore from a known-good backup and investigate.",
                    category="fim",
                    mitre_attack="T1070",
                    evidence={"path": fpath, "change": "deleted"},
                )
            )
            continue

        if os.path.isdir(fpath):
            unreadable.append(fpath)
            warnings.append(f"Monitored file replaced by directory during FIM check: {fpath}")
            findings.append(
                Finding(
                    rule_id="ER-FIM-005",
                    title=f"Monitored file replaced by directory: {os.path.basename(fpath)}",
                    severity="HIGH",
                    description=f"Monitored baseline file '{fpath}' is now a directory instead of a regular file.",
                    fix="Investigate unauthorized filesystem changes and restore the expected file from a known-good backup.",
                    category="fim",
                    mitre_attack="T1565.001",
                    evidence={"path": fpath, "change": "replaced_with_directory"},
                )
            )
            continue

        try:
            st = os.stat(fpath)
            current_hash = _sha256_file(fpath)
            current_mode = stat.S_IMODE(st.st_mode)
            if current_hash != expected.get("sha256"):
                modified.append(fpath)
                findings.append(
                    Finding(
                        rule_id="ER-FIM-001",
                        title=f"File integrity drift detected: {os.path.basename(fpath)}",
                        severity="HIGH",
                        description=(
                            f"SHA-256 digest changed for '{fpath}' "
                            f"(expected {str(expected.get('sha256'))[:12]}..., got {current_hash[:12]}...)."
                        ),
                        fix="Review change tickets or package updates for this path. Restore from a trusted source if unexpected.",
                        category="fim",
                        mitre_attack="T1565.001",
                        evidence={
                            "path": fpath,
                            "change": "modified",
                            "expected_sha256": expected.get("sha256"),
                            "actual_sha256": current_hash,
                        },
                    )
                )
            elif expected.get("mode") is not None and current_mode != expected.get("mode"):
                permission_changed.append(fpath)
                findings.append(
                    Finding(
                        rule_id="ER-FIM-003",
                        title=f"File permission changed: {os.path.basename(fpath)}",
                        severity="MEDIUM",
                        description=f"Mode bits changed on '{fpath}' from {oct(expected.get('mode'))} to {oct(current_mode)}.",
                        fix="Confirm whether permission changes were intentional and restrict write access on sensitive configs.",
                        category="fim",
                        mitre_attack="T1222",
                        evidence={"path": fpath, "change": "permission_changed"},
                    )
                )
        except OSError as exc:
            unreadable.append(fpath)
            warnings.append(f"Unreadable during FIM check: {fpath} ({exc})")
            findings.append(
                Finding(
                    rule_id="ER-FIM-005",
                    title=f"Monitored file unreadable during FIM check: {os.path.basename(fpath)}",
                    severity="HIGH",
                    description=f"Monitored file '{fpath}' could not be read for SHA-256 verification ({exc}).",
                    fix="Verify file permissions, locks, and filesystem integrity for this monitored path.",
                    category="fim",
                    mitre_attack="T1565.001",
                    evidence={"path": fpath, "change": "unreadable", "error": str(exc)},
                )
            )

    for fpath in sorted(current_paths):
        if fpath not in expected_files:
            added.append(fpath)
            findings.append(
                Finding(
                    rule_id="ER-FIM-004",
                    title=f"New file added in monitored path: {os.path.basename(fpath)}",
                    severity="MEDIUM",
                    description=f"File '{fpath}' was added under a monitored FIM root after baseline creation.",
                    fix="Confirm the new file belongs to an authorized change and refresh the FIM baseline if approved.",
                    category="fim",
                    mitre_attack="T1105",
                    evidence={"path": fpath, "change": "added"},
                )
            )

    summary = {
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "baseline_file_count": len(expected_files),
        "added": added,
        "modified": modified,
        "deleted": deleted,
        "permission_changed": permission_changed,
        "unreadable": unreadable,
        "drift_count": len(added) + len(modified) + len(deleted) + len(permission_changed) + len(unreadable),
    }
    return summary, findings, warnings
