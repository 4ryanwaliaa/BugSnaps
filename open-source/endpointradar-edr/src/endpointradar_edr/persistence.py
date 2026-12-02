from __future__ import annotations

import csv
import glob
import io
import os
import platform
import plistlib
import subprocess
from typing import Any, Dict, List, Tuple

from endpointradar_edr.rules import Finding, evaluate_persistence_rules


def parse_schtasks_csv(raw_csv: str, max_items: int = 80) -> List[Dict[str, Any]]:
    entries: List[Dict[str, Any]] = []
    reader = csv.reader(io.StringIO((raw_csv or "").strip()))
    for row in reader:
        if len(row) < 3:
            continue
        task_name = row[0].strip()
        next_run = row[1].strip()
        status = row[2].strip()
        if not task_name or task_name.lower() == "taskname":
            continue
        if task_name.startswith("\\Microsoft\\"):
            continue
        if status.lower() == "disabled":
            continue
        entries.append(
            {
                "kind": "scheduled_task",
                "name": task_name.rsplit("\\", 1)[-1],
                "location": task_name,
                "command": task_name,
                "status": status,
                "next_run": next_run,
            }
        )
        if len(entries) >= max_items:
            break
    return entries


def _collect_windows(warnings: List[str]) -> List[Dict[str, Any]]:
    entries: List[Dict[str, Any]] = []
    try:
        import winreg  # type: ignore

        reg_targets = (
            (winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run", "HKCU\\...\\Run"),
            (winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\RunOnce", "HKCU\\...\\RunOnce"),
            (winreg.HKEY_LOCAL_MACHINE, r"Software\Microsoft\Windows\CurrentVersion\Run", "HKLM\\...\\Run"),
            (winreg.HKEY_LOCAL_MACHINE, r"Software\Microsoft\Windows\CurrentVersion\RunOnce", "HKLM\\...\\RunOnce"),
            (winreg.HKEY_LOCAL_MACHINE, r"Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Run", "HKLM\\WOW6432Node\\...\\Run"),
        )
        for hive, subkey, label in reg_targets:
            try:
                with winreg.OpenKey(hive, subkey, 0, winreg.KEY_READ) as key:
                    index = 0
                    while True:
                        try:
                            val_name, val_data, _ = winreg.EnumValue(key, index)
                            entries.append(
                                {
                                    "kind": "registry_run",
                                    "name": str(val_name),
                                    "location": label,
                                    "command": str(val_data),
                                }
                            )
                            index += 1
                        except OSError:
                            break
            except OSError:
                continue
    except ImportError:
        warnings.append("winreg unavailable on this Python runtime.")

    startup_dirs = [
        os.path.expandvars(r"%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"),
        os.path.expandvars(r"%ProgramData%\Microsoft\Windows\Start Menu\Programs\Startup"),
    ]
    for folder in startup_dirs:
        if os.path.isdir(folder):
            try:
                for item in os.listdir(folder):
                    if item.lower() == "desktop.ini":
                        continue
                    full_path = os.path.join(folder, item)
                    entries.append(
                        {
                            "kind": "startup_folder",
                            "name": item,
                            "location": folder,
                            "command": full_path,
                        }
                    )
            except OSError:
                warnings.append(f"Permission denied reading startup folder: {folder}")

    try:
        proc = subprocess.run(
            ["schtasks", "/query", "/fo", "csv", "/nh"],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            entries.extend(parse_schtasks_csv(proc.stdout))
    except (OSError, subprocess.SubprocessError):
        warnings.append("Could not query Windows scheduled tasks via schtasks.")

    return entries


def _collect_linux(warnings: List[str]) -> List[Dict[str, Any]]:
    entries: List[Dict[str, Any]] = []
    cron_paths = ["/etc/crontab"] + glob.glob("/etc/cron.d/*")
    for path in cron_paths:
        if not os.path.isfile(path):
            continue
        try:
            with open(path, "r", encoding="utf-8", errors="replace") as fh:
                for idx, line in enumerate(fh, 1):
                    text = line.strip()
                    if not text or text.startswith("#") or "=" in text.split()[0]:
                        continue
                    entries.append(
                        {
                            "kind": "cron",
                            "name": f"{os.path.basename(path)}:{idx}",
                            "location": path,
                            "command": text[:300],
                        }
                    )
        except OSError:
            continue

    try:
        proc = subprocess.run(["crontab", "-l"], capture_output=True, text=True, timeout=5, check=False)
        if proc.returncode == 0 and proc.stdout.strip():
            for idx, line in enumerate(proc.stdout.splitlines(), 1):
                text = line.strip()
                if not text or text.startswith("#"):
                    continue
                entries.append(
                    {
                        "kind": "user_crontab",
                        "name": f"crontab:{idx}",
                        "location": "user_crontab",
                        "command": text[:300],
                    }
                )
    except (OSError, subprocess.SubprocessError):
        pass

    autostart_dir = os.path.expanduser("~/.config/autostart")
    for desktop_file in glob.glob(os.path.join(autostart_dir, "*.desktop")):
        try:
            with open(desktop_file, "r", encoding="utf-8", errors="replace") as fh:
                for line in fh:
                    if line.startswith("Exec="):
                        entries.append(
                            {
                                "kind": "xdg_autostart",
                                "name": os.path.basename(desktop_file),
                                "location": desktop_file,
                                "command": line[5:].strip(),
                            }
                        )
                        break
        except OSError:
            continue

    for service_file in glob.glob("/etc/systemd/system/*.service")[:50]:
        try:
            with open(service_file, "r", encoding="utf-8", errors="replace") as fh:
                for line in fh:
                    if line.startswith("ExecStart="):
                        entries.append(
                            {
                                "kind": "systemd_unit",
                                "name": os.path.basename(service_file),
                                "location": service_file,
                                "command": line[10:].strip(),
                            }
                        )
                        break
        except OSError:
            continue

    if not entries:
        warnings.append("No readable persistence entries found in standard Linux autostart locations.")
    return entries


def _collect_macos() -> List[Dict[str, Any]]:
    entries: List[Dict[str, Any]] = []
    plist_dirs = [
        os.path.expanduser("~/Library/LaunchAgents"),
        "/Library/LaunchAgents",
        "/Library/LaunchDaemons",
    ]
    for folder in plist_dirs:
        for plist_path in glob.glob(os.path.join(folder, "*.plist")):
            try:
                with open(plist_path, "rb") as fh:
                    data = plistlib.load(fh)
                prog_args = data.get("ProgramArguments") or []
                program = data.get("Program") or ""
                cmd = " ".join(str(x) for x in prog_args) if prog_args else str(program)
                entries.append(
                    {
                        "kind": "launch_plist",
                        "name": str(data.get("Label") or os.path.basename(plist_path)),
                        "location": plist_path,
                        "command": cmd,
                    }
                )
            except (OSError, plistlib.InvalidFileException, ValueError):
                continue
    return entries


def collect_persistence() -> Tuple[List[Dict[str, Any]], List[Finding], List[str]]:
    warnings: List[str] = []
    system_name = platform.system()
    if system_name == "Windows":
        entries = _collect_windows(warnings)
    elif system_name == "Darwin":
        entries = _collect_macos()
    else:
        entries = _collect_linux(warnings)
    findings = evaluate_persistence_rules(entries)
    return entries, findings, warnings
