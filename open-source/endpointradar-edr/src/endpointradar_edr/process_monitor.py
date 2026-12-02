from __future__ import annotations

import csv
import io
import json
import os
import platform
import subprocess
from typing import Any, Dict, List, Optional, Tuple

from endpointradar_edr.rules import Finding, evaluate_process_rules

try:
    import psutil  # type: ignore
except ImportError:  # pragma: no cover - optional dependency
    psutil = None


def parse_cim_processes_json(raw_json: str) -> List[Dict[str, Any]]:
    text = (raw_json or "").strip()
    if not text:
        return []
    parsed = json.loads(text)
    if isinstance(parsed, dict):
        parsed = [parsed]
    if not isinstance(parsed, list):
        return []
    results: List[Dict[str, Any]] = []
    for item in parsed:
        if not isinstance(item, dict):
            continue
        pid = item.get("ProcessId")
        if pid is None:
            continue
        results.append(
            {
                "pid": int(pid),
                "ppid": int(item["ParentProcessId"]) if item.get("ParentProcessId") is not None else None,
                "name": str(item.get("Name") or ""),
                "executable_path": str(item.get("ExecutablePath") or ""),
                "command_line": str(item.get("CommandLine") or ""),
            }
        )
    return results


def parse_tasklist_csv(raw_csv: str) -> List[Dict[str, Any]]:
    text = (raw_csv or "").strip()
    if not text:
        return []
    results: List[Dict[str, Any]] = []
    reader = csv.reader(io.StringIO(text))
    for row in reader:
        if len(row) < 2:
            continue
        name = row[0].strip()
        try:
            pid = int(row[1].strip())
        except ValueError:
            continue
        results.append(
            {
                "pid": pid,
                "ppid": None,
                "name": name,
                "executable_path": "",
                "command_line": "",
            }
        )
    return results


def parse_ps_output(raw_ps: str) -> List[Dict[str, Any]]:
    results: List[Dict[str, Any]] = []
    for line in (raw_ps or "").splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        parts = stripped.split(None, 3)
        if len(parts) < 3:
            continue
        try:
            pid = int(parts[0])
            ppid = int(parts[1])
        except ValueError:
            continue
        name = parts[2]
        args = parts[3] if len(parts) > 3 else name
        results.append(
            {
                "pid": pid,
                "ppid": ppid,
                "name": name,
                "executable_path": "",
                "command_line": args,
            }
        )
    return results


def _collect_windows(warnings: List[str]) -> List[Dict[str, Any]]:
    cmd = [
        "powershell",
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name,ExecutablePath,CommandLine | ConvertTo-Json -Compress",
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=15, check=False)
        if proc.returncode == 0 and proc.stdout.strip():
            rows = parse_cim_processes_json(proc.stdout)
            if rows:
                empty_cmd = sum(1 for r in rows if not r.get("command_line") and r.get("pid", 0) not in (0, 4))
                if empty_cmd > len(rows) // 2:
                    warnings.append(
                        f"Command-line visibility was restricted for {empty_cmd} of {len(rows)} processes (standard-user token)."
                    )
                return rows
    except (OSError, subprocess.SubprocessError, ValueError):
        pass

    try:
        proc = subprocess.run(
            ["tasklist", "/fo", "csv", "/nh"],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            warnings.append("Fell back to tasklist process list; command-line arguments were not available.")
            return parse_tasklist_csv(proc.stdout)
    except (OSError, subprocess.SubprocessError):
        pass
    return []


def _collect_linux_proc() -> List[Dict[str, Any]]:
    results: List[Dict[str, Any]] = []
    if not os.path.isdir("/proc"):
        return results
    for entry in os.listdir("/proc"):
        if not entry.isdigit():
            continue
        pid = int(entry)
        proc_dir = os.path.join("/proc", entry)
        name = ""
        cmdline = ""
        exe = ""
        ppid: Optional[int] = None
        try:
            with open(os.path.join(proc_dir, "comm"), "r", encoding="utf-8", errors="replace") as fh:
                name = fh.read().strip()
        except OSError:
            pass
        try:
            with open(os.path.join(proc_dir, "cmdline"), "rb") as fh:
                raw = fh.read()
            cmdline = " ".join(part.decode("utf-8", errors="replace") for part in raw.split(b"\x00") if part)
        except OSError:
            pass
        try:
            exe = os.readlink(os.path.join(proc_dir, "exe"))
        except OSError:
            pass
        try:
            with open(os.path.join(proc_dir, "stat"), "r", encoding="utf-8", errors="replace") as fh:
                stat_text = fh.read()
            rparen = stat_text.rfind(")")
            if rparen != -1:
                fields = stat_text[rparen + 2 :].split()
                if len(fields) >= 2:
                    ppid = int(fields[1])
        except (OSError, ValueError):
            pass
        if name or cmdline or exe:
            results.append(
                {
                    "pid": pid,
                    "ppid": ppid,
                    "name": name or os.path.basename(exe),
                    "executable_path": exe,
                    "command_line": cmdline,
                }
            )
    return results


def _collect_posix(system_name: str, warnings: List[str]) -> List[Dict[str, Any]]:
    try:
        proc = subprocess.run(
            ["ps", "-eo", "pid=,ppid=,comm=,args="],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            rows = parse_ps_output(proc.stdout)
            if rows:
                return rows
    except (OSError, subprocess.SubprocessError):
        pass
    if system_name == "Linux":
        rows = _collect_linux_proc()
        if rows:
            return rows
    warnings.append("Process enumeration via ps/proc returned limited or empty output.")
    return []


def _enrich_with_psutil(rows: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    if psutil is None:
        return rows
    if not rows:
        collected: List[Dict[str, Any]] = []
        for proc in psutil.process_iter(["pid", "ppid", "name", "exe", "cmdline"]):
            try:
                info = proc.info
                cmdline = info.get("cmdline") or []
                collected.append(
                    {
                        "pid": int(info["pid"]),
                        "ppid": int(info["ppid"]) if info.get("ppid") is not None else None,
                        "name": str(info.get("name") or ""),
                        "executable_path": str(info.get("exe") or ""),
                        "command_line": " ".join(str(part) for part in cmdline),
                    }
                )
            except (psutil.Error, KeyError, TypeError, ValueError):
                continue
        return collected

    by_pid = {row["pid"]: row for row in rows if isinstance(row.get("pid"), int)}
    for proc in psutil.process_iter(["pid", "exe", "cmdline"]):
        try:
            pid = int(proc.info["pid"])
            target = by_pid.get(pid)
            if not target:
                continue
            if not target.get("executable_path") and proc.info.get("exe"):
                target["executable_path"] = str(proc.info["exe"])
            if not target.get("command_line") and proc.info.get("cmdline"):
                target["command_line"] = " ".join(str(p) for p in proc.info["cmdline"])
        except (psutil.Error, KeyError, TypeError, ValueError):
            continue
    return rows


def collect_processes() -> Tuple[List[Dict[str, Any]], List[Finding], List[str]]:
    warnings: List[str] = []
    system_name = platform.system()
    if system_name == "Windows":
        processes = _collect_windows(warnings)
    else:
        processes = _collect_posix(system_name, warnings)
    processes = _enrich_with_psutil(processes)
    findings = evaluate_process_rules(processes)
    return processes, findings, warnings
