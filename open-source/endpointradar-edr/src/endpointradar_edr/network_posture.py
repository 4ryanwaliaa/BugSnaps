from __future__ import annotations

import ipaddress
import platform
import re
import subprocess
from typing import Any, Dict, List, Optional, Tuple

from endpointradar_edr.rules import Finding, evaluate_network_rules


def classify_bind_scope(address: str) -> str:
    cleaned = (address or "").strip().strip("[]")
    if "%" in cleaned:
        cleaned = cleaned.split("%", 1)[0]
    if cleaned in ("*", "0.0.0.0", "::", "::0"):
        return "wildcard"
    if cleaned in ("127.0.0.1", "::1", "localhost"):
        return "loopback"
    try:
        ip_obj = ipaddress.ip_address(cleaned)
        if isinstance(ip_obj, ipaddress.IPv6Address) and ip_obj.ipv4_mapped is not None:
            ip_obj = ip_obj.ipv4_mapped
        if ip_obj.is_loopback:
            return "loopback"
        if ip_obj.is_unspecified:
            return "wildcard"
        return "interface"
    except ValueError:
        return "unknown"


def _split_host_port(endpoint: str) -> Tuple[str, Optional[int]]:
    token = (endpoint or "").strip()
    if not token:
        return "", None
    if token.startswith("["):
        end = token.rfind("]")
        if end != -1:
            host = token[1:end]
            if end + 1 < len(token) and token[end + 1] == ":":
                port_str = token[end + 2 :]
                return host, int(port_str) if port_str.isdigit() else None
            return host, None
    if token.count(":") == 1:
        host, port_str = token.rsplit(":", 1)
        return host, int(port_str) if port_str.isdigit() else None
    if ":" in token:
        try:
            ipaddress.ip_address(token)
            return token, None
        except ValueError:
            host, port_str = token.rsplit(":", 1)
            return host, int(port_str) if port_str.isdigit() else None
    return token, None


def parse_netstat_windows_output(raw_output: str) -> List[Dict[str, Any]]:
    listeners: List[Dict[str, Any]] = []
    for line in (raw_output or "").splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        parts = stripped.split()
        proto = parts[0].upper() if parts else ""
        if proto not in ("TCP", "UDP") or len(parts) < 4:
            continue
        if proto == "TCP":
            if len(parts) < 5 or parts[3].upper() != "LISTENING":
                continue
            local_ep = parts[1]
            pid_token = parts[4]
        else:
            local_ep = parts[1]
            pid_token = parts[-1]
        host, port = _split_host_port(local_ep)
        if port is None:
            continue
        pid: Optional[int] = int(pid_token) if pid_token.isdigit() else None
        listeners.append(
            {
                "protocol": proto,
                "local_address": host,
                "local_port": port,
                "bind_scope": classify_bind_scope(host),
                "pid": pid,
                "process_name": "",
            }
        )
    return listeners


def parse_ss_output(raw_output: str) -> List[Dict[str, Any]]:
    listeners: List[Dict[str, Any]] = []
    pid_re = re.compile(r'users:\(\("([^"]+)",pid=(\d+)')
    for line in (raw_output or "").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("Netid"):
            continue
        parts = stripped.split()
        if len(parts) < 5:
            continue
        proto = parts[0].upper()
        state = parts[1].upper()
        if proto.startswith("TCP") and state != "LISTEN":
            continue
        local_ep = parts[4]
        host, port = _split_host_port(local_ep)
        if port is None:
            continue
        pid: Optional[int] = None
        proc_name = ""
        match = pid_re.search(stripped)
        if match:
            proc_name = match.group(1)
            pid = int(match.group(2))
        listeners.append(
            {
                "protocol": "TCP" if proto.startswith("TCP") else "UDP",
                "local_address": host,
                "local_port": port,
                "bind_scope": classify_bind_scope(host),
                "pid": pid,
                "process_name": proc_name,
            }
        )
    return listeners


def parse_proc_net_table(raw_table: str, protocol: str = "TCP") -> List[Dict[str, Any]]:
    listeners: List[Dict[str, Any]] = []
    lines = (raw_table or "").splitlines()
    for line in lines[1:]:
        parts = line.strip().split()
        if len(parts) < 4:
            continue
        local_hex = parts[1]
        state_hex = parts[3]
        if protocol == "TCP" and state_hex != "0A":
            continue
        if ":" not in local_hex:
            continue
        ip_hex, port_hex = local_hex.split(":", 1)
        try:
            port = int(port_hex, 16)
            if len(ip_hex) == 8:
                octets = [str(int(ip_hex[i : i + 2], 16)) for i in (6, 4, 2, 0)]
                host = ".".join(octets)
            else:
                host = "::" if ip_hex == "0" * 32 else "::1"
        except ValueError:
            continue
        listeners.append(
            {
                "protocol": protocol,
                "local_address": host,
                "local_port": port,
                "bind_scope": classify_bind_scope(host),
                "pid": None,
                "process_name": "",
            }
        )
    return listeners


def parse_lsof_output(raw_output: str) -> List[Dict[str, Any]]:
    listeners: List[Dict[str, Any]] = []
    for line in (raw_output or "").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("COMMAND"):
            continue
        if "(LISTEN)" not in stripped and "UDP" not in stripped:
            continue
        parts = stripped.split()
        if len(parts) < 9:
            continue
        proc_name = parts[0]
        pid = int(parts[1]) if parts[1].isdigit() else None
        proto = "UDP" if "UDP" in parts[7].upper() else "TCP"
        ep_token = parts[8]
        host, port = _split_host_port(ep_token)
        if port is None:
            continue
        listeners.append(
            {
                "protocol": proto,
                "local_address": host,
                "local_port": port,
                "bind_scope": classify_bind_scope(host),
                "pid": pid,
                "process_name": proc_name,
            }
        )
    return listeners


def collect_network_listeners(
    pid_name_map: Optional[Dict[int, str]] = None,
) -> Tuple[List[Dict[str, Any]], List[Finding], List[str]]:
    warnings: List[str] = []
    listeners: List[Dict[str, Any]] = []
    system_name = platform.system()

    if system_name == "Windows":
        combined: List[str] = []
        for proto_flag in ("tcp", "udp"):
            try:
                proc = subprocess.run(
                    ["netstat", "-ano", "-p", proto_flag],
                    capture_output=True,
                    text=True,
                    timeout=10,
                    check=False,
                )
                if proc.returncode == 0 and proc.stdout:
                    combined.append(proc.stdout)
            except (OSError, subprocess.SubprocessError):
                pass
        if combined:
            listeners = parse_netstat_windows_output("\n".join(combined))
        else:
            warnings.append("Windows netstat socket enumeration failed.")
    elif system_name == "Linux":
        collected = False
        try:
            proc = subprocess.run(["ss", "-tulnp"], capture_output=True, text=True, timeout=10, check=False)
            if proc.returncode == 0 and proc.stdout.strip():
                listeners = parse_ss_output(proc.stdout)
                collected = True
        except (OSError, subprocess.SubprocessError):
            pass
        if not collected:
            for path, proto in (("/proc/net/tcp", "TCP"), ("/proc/net/udp", "UDP")):
                try:
                    with open(path, "r", encoding="utf-8", errors="replace") as fh:
                        listeners.extend(parse_proc_net_table(fh.read(), proto))
                    collected = True
                except OSError:
                    pass
        if not collected:
            warnings.append("Linux socket enumeration failed via ss and /proc/net.")
    else:
        try:
            proc = subprocess.run(["lsof", "-i", "-P", "-n"], capture_output=True, text=True, timeout=10, check=False)
            if proc.returncode == 0 and proc.stdout.strip():
                listeners = parse_lsof_output(proc.stdout)
        except (OSError, subprocess.SubprocessError):
            warnings.append("macOS/POSIX lsof socket enumeration unavailable.")

    if pid_name_map:
        for item in listeners:
            pid = item.get("pid")
            if isinstance(pid, int) and not item.get("process_name"):
                item["process_name"] = pid_name_map.get(pid, "")

    dedup: List[Dict[str, Any]] = []
    seen: set = set()
    for item in listeners:
        key = (item.get("protocol"), item.get("local_address"), item.get("local_port"), item.get("pid"))
        if key not in seen:
            seen.add(key)
            dedup.append(item)

    findings = evaluate_network_rules(dedup)
    return dedup, findings, warnings
