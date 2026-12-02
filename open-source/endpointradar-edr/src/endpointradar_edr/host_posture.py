from __future__ import annotations

import json
import os
import platform
import re
import subprocess
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from endpointradar_edr.rules import Finding


def _run_powershell_json(command: str, timeout: int = 12) -> Optional[Any]:
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-NonInteractive", "-Command", command],
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            return None
        return json.loads(proc.stdout.strip())
    except (OSError, subprocess.SubprocessError, ValueError):
        return None


def normalize_defender_status(mp_data: Optional[Dict[str, Any]], av_products: Optional[Any] = None) -> Dict[str, Any]:
    if isinstance(mp_data, dict):
        av_enabled = mp_data.get("AntivirusEnabled")
        rtp_enabled = mp_data.get("RealTimeProtectionEnabled")
        tamper_src = mp_data.get("TamperProtectionSource")
        is_tamper = mp_data.get("IsTamperProtected")
        tamper_bool: Optional[bool] = None
        if isinstance(is_tamper, bool):
            tamper_bool = is_tamper
        elif isinstance(tamper_src, str) and tamper_src.strip():
            tamper_bool = tamper_src.strip().lower() not in ("disabled", "none", "off", "false")
        status = "Enabled" if (av_enabled is True and rtp_enabled is not False) else "Disabled" if av_enabled is False else "Unknown"
        result: Dict[str, Any] = {
            "status": status,
            "product": "Microsoft Defender",
            "real_time_protection": rtp_enabled,
        }
        if tamper_bool is not None:
            result["defender_tamper_protection"] = tamper_bool
        return result

    if av_products:
        items = av_products if isinstance(av_products, list) else [av_products]
        for entry in items:
            if not isinstance(entry, dict):
                continue
            name = str(entry.get("displayName") or "Antivirus")
            state = entry.get("productState")
            enabled = isinstance(state, int) and ((state >> 12) & 0xF) == 1
            return {
                "status": "Enabled" if enabled else "Unknown",
                "product": name,
            }

    return {"status": "Unknown"}


def normalize_firewall_profiles(raw_profiles: Optional[Any]) -> Dict[str, Any]:
    profiles: Dict[str, Dict[str, str]] = {
        "Domain": {"state": "Unknown"},
        "Private": {"state": "Unknown"},
        "Public": {"state": "Unknown"},
    }
    if not raw_profiles:
        return {"profiles": profiles}
    items = raw_profiles if isinstance(raw_profiles, list) else [raw_profiles]
    for item in items:
        if not isinstance(item, dict):
            continue
        name = str(item.get("Name") or "").strip().title()
        if name not in profiles:
            continue
        enabled = item.get("Enabled")
        if enabled in (True, 1, "True", "1", "ON"):
            profiles[name] = {"state": "ON"}
        elif enabled in (False, 0, "False", "0", "OFF"):
            profiles[name] = {"state": "OFF"}
    return {"profiles": profiles}


def parse_hotfix_days(raw_hotfix: Optional[Any], now: Optional[datetime] = None) -> Dict[str, Any]:
    ref_now = now or datetime.now(timezone.utc)
    if not raw_hotfix:
        return {"days_since_last_patch": None, "hotfix_count": 0}
    items = raw_hotfix if isinstance(raw_hotfix, list) else [raw_hotfix]
    latest: Optional[datetime] = None
    count = 0
    for item in items:
        if not isinstance(item, dict):
            continue
        count += 1
        installed_on = str(item.get("InstalledOn") or "").strip()
        if not installed_on:
            continue
        for fmt in ("%Y-%m-%d", "%m/%d/%Y", "%d-%m-%Y", "%Y-%m-%dT%H:%M:%S"):
            try:
                parsed = datetime.strptime(installed_on[:19], fmt).replace(tzinfo=timezone.utc)
                if latest is None or parsed > latest:
                    latest = parsed
                break
            except ValueError:
                continue
    days = max(0, (ref_now - latest).days) if latest is not None else None
    return {"days_since_last_patch": days, "hotfix_count": count}


def _collect_windows_posture(warnings: List[str]) -> Dict[str, Any]:
    mp_data = _run_powershell_json(
        "Get-MpComputerStatus -ErrorAction SilentlyContinue | Select-Object AMRunningMode,AntivirusEnabled,RealTimeProtectionEnabled,IsTamperProtected,TamperProtectionSource | ConvertTo-Json -Compress"
    )
    av_products = _run_powershell_json(
        "Get-CimInstance -Namespace root\\SecurityCenter2 -ClassName AntivirusProduct -ErrorAction SilentlyContinue | Select-Object displayName,productState | ConvertTo-Json -Compress"
    )
    antivirus = normalize_defender_status(mp_data if isinstance(mp_data, dict) else None, av_products)
    if antivirus.get("status") == "Unknown":
        warnings.append("Antivirus state could not be confirmed from Defender or SecurityCenter2.")

    fw_raw = _run_powershell_json(
        "Get-NetFirewallProfile -ErrorAction SilentlyContinue | Select-Object Name,Enabled | ConvertTo-Json -Compress"
    )
    firewall = normalize_firewall_profiles(fw_raw)

    hotfix_raw = _run_powershell_json(
        "Get-HotFix -ErrorAction SilentlyContinue | Select-Object HotFixID,@{N='InstalledOn';E={if($_.InstalledOn){$_.InstalledOn.ToString('yyyy-MM-dd')}else{''}}} | ConvertTo-Json -Compress",
        timeout=15,
    )
    patches = parse_hotfix_days(hotfix_raw)
    if patches["days_since_last_patch"] is None:
        warnings.append("Latest Windows hotfix install date was unavailable.")

    secure_boot_state = "unknown"
    try:
        import winreg  # type: ignore

        with winreg.OpenKey(
            winreg.HKEY_LOCAL_MACHINE,
            r"SYSTEM\CurrentControlSet\Control\SecureBoot\State",
            0,
            winreg.KEY_READ,
        ) as key:
            val, _ = winreg.QueryValueEx(key, "UEFISecureBootEnabled")
            secure_boot_state = "enabled" if int(val) == 1 else "disabled"
    except OSError:
        sb = _run_powershell_json("try { Confirm-SecureBootUEFI | ConvertTo-Json -Compress } catch { $null }")
        if sb is True:
            secure_boot_state = "enabled"
        elif sb is False:
            secure_boot_state = "disabled"
        else:
            warnings.append("Secure Boot status could not be confirmed without administrative privileges or UEFI access.")

    drive_enc_state = "unknown"
    try:
        proc = subprocess.run(
            ["manage-bde", "-status", os.environ.get("SystemDrive", "C:")],
            capture_output=True,
            text=True,
            timeout=8,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout:
            text = proc.stdout.lower()
            if "protection on" in text or "fully encrypted" in text:
                drive_enc_state = "enabled"
            elif "protection off" in text or "fully decrypted" in text:
                drive_enc_state = "disabled"
        else:
            warnings.append("BitLocker drive encryption status requires elevation (reported as unknown).")
    except (OSError, subprocess.SubprocessError):
        warnings.append("manage-bde unavailable; drive encryption reported as unknown.")

    return {
        "os": "Windows",
        "os_version": platform.platform(),
        "antivirus": antivirus,
        "firewall": firewall,
        "patches": patches,
        "device_protection": {
            "secure_boot": {"state": secure_boot_state},
            "system_drive_encryption": {"state": drive_enc_state},
        },
        "posture_checks": {
            "os_build": platform.version(),
            "av_status": antivirus.get("status", "Unknown"),
            "firewall_all_on": all(
                p.get("state") == "ON" for p in firewall["profiles"].values()
            ),
            "secure_boot": secure_boot_state,
            "drive_encryption": drive_enc_state,
        },
    }


def _collect_posix_posture(system_name: str, warnings: List[str]) -> Dict[str, Any]:
    fw_state = "Unknown"
    if system_name == "Linux":
        try:
            proc = subprocess.run(["ufw", "status"], capture_output=True, text=True, timeout=5, check=False)
            if proc.returncode == 0:
                fw_state = "ON" if "status: active" in proc.stdout.lower() else "OFF"
        except (OSError, subprocess.SubprocessError):
            pass
    elif system_name == "Darwin":
        try:
            proc = subprocess.run(
                ["/usr/libexec/ApplicationFirewall/socketfilterfw", "--getglobalstate"],
                capture_output=True,
                text=True,
                timeout=5,
                check=False,
            )
            if proc.returncode == 0:
                fw_state = "ON" if "enabled" in proc.stdout.lower() else "OFF"
        except (OSError, subprocess.SubprocessError):
            pass

    if fw_state == "Unknown":
        warnings.append(f"Host firewall state on {system_name} requires elevated inspection (reported as Unknown).")

    firewall = {
        "profiles": {
            "Domain": {"state": fw_state},
            "Private": {"state": fw_state},
            "Public": {"state": fw_state},
        }
    }
    return {
        "os": system_name,
        "os_version": platform.platform(),
        "antivirus": {"status": "Unknown"},
        "firewall": firewall,
        "patches": {"days_since_last_patch": None, "hotfix_count": 0},
        "device_protection": {
            "secure_boot": {"state": "unknown"},
            "system_drive_encryption": {"state": "unknown"},
        },
        "posture_checks": {
            "os_build": platform.release(),
            "av_status": "Unknown",
            "firewall_all_on": fw_state == "ON",
            "secure_boot": "unknown",
            "drive_encryption": "unknown",
        },
    }


def evaluate_posture_findings(posture: Dict[str, Any]) -> List[Finding]:
    findings: List[Finding] = []
    av = posture.get("antivirus") or {}
    if av.get("status") == "Disabled":
        findings.append(
            Finding(
                rule_id="ER-POST-001",
                title="Real-time antivirus protection is disabled",
                severity="CRITICAL",
                description="Endpoint antivirus or real-time protection reported Disabled.",
                fix="Enable Microsoft Defender real-time protection or verify your approved endpoint security agent is active.",
                category="posture",
                mitre_attack="T1562.001",
            )
        )
    if av.get("defender_tamper_protection") is False:
        findings.append(
            Finding(
                rule_id="ER-POST-002",
                title="Microsoft Defender Tamper Protection is disabled",
                severity="HIGH",
                description="Tamper Protection prevents unauthorized scripts or tools from disabling Defender settings.",
                fix="Enable Tamper Protection in Windows Security -> Virus & threat protection settings or Intune/MDM.",
                category="posture",
                mitre_attack="T1562.001",
            )
        )

    profiles = ((posture.get("firewall") or {}).get("profiles")) or {}
    off_profiles = [name for name, cfg in profiles.items() if isinstance(cfg, dict) and cfg.get("state") == "OFF"]
    if off_profiles:
        findings.append(
            Finding(
                rule_id="ER-POST-003",
                title=f"Host firewall profile disabled ({', '.join(off_profiles)})",
                severity="HIGH",
                description=f"Host firewall protection is turned OFF for profile(s): {', '.join(off_profiles)}.",
                fix="Re-enable the host firewall across Domain, Private, and Public profiles.",
                category="posture",
                mitre_attack="T1562.004",
            )
        )

    days = (posture.get("patches") or {}).get("days_since_last_patch")
    if isinstance(days, int) and days > 45:
        findings.append(
            Finding(
                rule_id="ER-POST-004",
                title=f"OS patching appears overdue ({days} days since last hotfix)",
                severity="MEDIUM",
                description=f"The most recent recorded hotfix was installed {days} days ago.",
                fix="Run Windows Update / OS package updates and reboot if pending.",
                category="posture",
            )
        )

    protection = posture.get("device_protection") or {}
    if (protection.get("secure_boot") or {}).get("state") == "disabled":
        findings.append(
            Finding(
                rule_id="ER-POST-005",
                title="UEFI Secure Boot is disabled",
                severity="MEDIUM",
                description="Secure Boot helps verify bootloader integrity before the operating system starts.",
                fix="Enable Secure Boot in system UEFI firmware settings if hardware supports it.",
                category="posture",
                mitre_attack="T1542",
            )
        )
    if (protection.get("system_drive_encryption") or {}).get("state") == "disabled":
        findings.append(
            Finding(
                rule_id="ER-POST-006",
                title="System drive encryption is disabled",
                severity="HIGH",
                description="Full-disk encryption is reported as disabled on the system volume, exposing offline data if the device is lost or stolen.",
                fix="Enable BitLocker or FileVault/LUKS full-disk encryption and escrow recovery keys.",
                category="posture",
            )
        )

    return findings


def collect_host_posture() -> Tuple[Dict[str, Any], List[Finding], List[str]]:
    warnings: List[str] = []
    system_name = platform.system()
    if system_name == "Windows":
        posture = _collect_windows_posture(warnings)
    else:
        posture = _collect_posix_posture(system_name, warnings)
    findings = evaluate_posture_findings(posture)
    return posture, findings, warnings
