from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

SEVERITIES: Tuple[str, ...] = ("CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO")
SEVERITY_RANK: Dict[str, int] = {
    "CRITICAL": 0,
    "HIGH": 1,
    "MEDIUM": 2,
    "LOW": 3,
    "INFO": 4,
}
SEVERITY_WEIGHT: Dict[str, int] = {
    "CRITICAL": 18,
    "HIGH": 10,
    "MEDIUM": 4,
    "LOW": 2,
    "INFO": 0,
}


@dataclass(frozen=True)
class EdrRule:
    rule_id: str
    title: str
    severity: str
    mitre_attack: str
    category: str
    description: str
    fix: str


@dataclass
class Finding:
    rule_id: str
    title: str
    severity: str
    description: str
    fix: str
    category: str = "edr"
    mitre_attack: str = ""
    evidence: Dict[str, Any] = field(default_factory=dict)

    def to_vulnerability(self) -> Dict[str, Any]:
        payload: Dict[str, Any] = {
            "title": self.title,
            "severity": self.severity,
            "description": self.description,
            "fix": self.fix,
            "rule_id": self.rule_id,
            "category": self.category,
        }
        if self.mitre_attack:
            payload["mitre_attack"] = self.mitre_attack
        if self.evidence:
            payload["evidence"] = self.evidence
        return payload


# Deterministic LOLBin & suspicious command-line detection rules.
PROCESS_RULES: Tuple[Tuple[EdrRule, re.Pattern, Optional[re.Pattern]], ...] = (
    (
        EdrRule(
            rule_id="ER-PROC-001",
            title="Encoded or hidden PowerShell execution",
            severity="HIGH",
            mitre_attack="T1059.001",
            category="process",
            description="A PowerShell process was invoked with encoded command flags or hidden window execution, which is commonly used to obscure script payloads.",
            fix="Inspect the parent process and decode the command arguments. Confirm whether an authorized administration tool launched it; terminate and isolate unauthorized sessions.",
        ),
        re.compile(r"(?:^|[\\/])(?:powershell|pwsh)(?:\.exe)?$", re.IGNORECASE),
        re.compile(
            r"(?:^|\s)(?:-enc(?:odedcommand)?\b|-ec\b|-e\s+[A-Za-z0-9+/=]{8,}|-w(?:indowstyle)?[\s=]+hidden\b|-nop(?:rofile)?\s+.*?(?:-ec\b|-enc(?!oding)|iex|downloadstring|frombase64string))",
            re.IGNORECASE,
        ),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-002",
            title="PowerShell download-and-execute cradle",
            severity="CRITICAL",
            mitre_attack="T1059.001",
            category="process",
            description="PowerShell command-line arguments reference in-memory download or execution primitives (Invoke-Expression, WebClient.DownloadString, or Invoke-WebRequest piping).",
            fix="Capture the full command line and parent PID, block the remote URL if unauthorized, and investigate host persistence and credential access.",
        ),
        re.compile(r"(?:^|[\\/])(?:powershell|pwsh)(?:\.exe)?$", re.IGNORECASE),
        re.compile(
            r"(?:downloadstring|downloadfile|invoke-expression|\biex\b|frombase64string|net\.webclient|bitstransfer)",
            re.IGNORECASE,
        ),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-003",
            title="Certutil used for remote download or payload decoding",
            severity="HIGH",
            mitre_attack="T1105",
            category="process",
            description="certutil.exe was launched with URL cache or decode flags, a known Living-off-the-Land technique for fetching or decoding payloads.",
            fix="Verify whether an administrator ran certutil for legitimate PKI work; otherwise inspect downloaded files and block the source host.",
        ),
        re.compile(r"(?:^|[\\/])certutil(?:\.exe)?$", re.IGNORECASE),
        re.compile(r"(?:-urlcache|-split|-decode|-decodehex|-encode)", re.IGNORECASE),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-004",
            title="Suspicious mshta.exe script or remote HTA execution",
            severity="HIGH",
            mitre_attack="T1218.005",
            category="process",
            description="mshta.exe was invoked with an HTTP/HTTPS URL or inline script protocol (vbscript:/javascript:).",
            fix="Terminate unauthorized mshta.exe processes, inspect the parent process tree, and restrict mshta.exe execution via application control.",
        ),
        re.compile(r"(?:^|[\\/])mshta(?:\.exe)?$", re.IGNORECASE),
        re.compile(r"(?:https?://|vbscript:|javascript:)", re.IGNORECASE),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-005",
            title="Suspicious rundll32.exe script or remote execution",
            severity="HIGH",
            mitre_attack="T1218.011",
            category="process",
            description="rundll32.exe arguments reference script protocols, remote paths, or user-writable temporary folders.",
            fix="Inspect the DLL or script target referenced by rundll32.exe and quarantine unverified binaries.",
        ),
        re.compile(r"(?:^|[\\/])rundll32(?:\.exe)?$", re.IGNORECASE),
        re.compile(r"(?:javascript:|vbscript:|https?://|\\users\\public\\|\\appdata\\local\\temp\\)", re.IGNORECASE),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-006",
            title="Regsvr32 scriptlet or remote COM registration",
            severity="HIGH",
            mitre_attack="T1218.010",
            category="process",
            description="regsvr32.exe was invoked silently with /i:http or scrobj.dll (Squiblydoo-style scriptlet execution).",
            fix="Review the URL or scriptlet path and enable Windows Defender Attack Surface Reduction or AppLocker rules for regsvr32.",
        ),
        re.compile(r"(?:^|[\\/])regsvr32(?:\.exe)?$", re.IGNORECASE),
        re.compile(r"(?:/i:https?://|scrobj\.dll)", re.IGNORECASE),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-007",
            title="BITSAdmin file transfer execution",
            severity="MEDIUM",
            mitre_attack="T1197",
            category="process",
            description="bitsadmin.exe was invoked with /transfer or /addfile flags, which can be abused for background payload staging.",
            fix="Audit active BITS jobs (`bitsadmin /list /allusers`) and confirm the transfer destination.",
        ),
        re.compile(r"(?:^|[\\/])bitsadmin(?:\.exe)?$", re.IGNORECASE),
        re.compile(r"(?:/transfer|/addfile|/create)", re.IGNORECASE),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-008",
            title="WMIC remote or local process creation",
            severity="MEDIUM",
            mitre_attack="T1047",
            category="process",
            description="wmic.exe was used with `process call create`, a pattern frequently seen in lateral movement and script execution.",
            fix="Confirm whether management automation triggered the WMI call and check lateral authentication logs.",
        ),
        re.compile(r"(?:^|[\\/])wmic(?:\.exe)?$", re.IGNORECASE),
        re.compile(r"process\s+call\s+create", re.IGNORECASE),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-009",
            title="POSIX shell pipe-to-interpreter download cradle",
            severity="HIGH",
            mitre_attack="T1059.004",
            category="process",
            description="A command line pipes curl or wget output directly into a shell or decodes base64 directly into sh/bash.",
            fix="Inspect the remote URL, check user shell history and cron jobs, and avoid piping unverified remote scripts into shells.",
        ),
        re.compile(r"(?:^|[\\/])(?:sh|bash|zsh|dash|curl|wget)$", re.IGNORECASE),
        re.compile(
            r"(?:(?:curl|wget)\s+[^|]+\|\s*(?:sh|bash|zsh)|base64\s+-d[^|]*\|\s*(?:sh|bash)|/dev/tcp/\d+\.\d+\.\d+\.\d+/\d+)",
            re.IGNORECASE,
        ),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-010",
            title="Interactive reverse shell or socket backdoor pattern",
            severity="CRITICAL",
            mitre_attack="T1059",
            category="process",
            description="Command-line arguments match a classic reverse shell invocation (netcat -e, /dev/tcp, or inline Python socket shell).",
            fix="Terminate the process immediately, preserve volatile telemetry, and audit inbound/outbound network connections.",
        ),
        re.compile(r".*", re.IGNORECASE),
        re.compile(
            r"(?:\b(?:nc|ncat|netcat)\b[^\n]*\s-e\s+(?:/bin/(?:ba)?sh|cmd\.exe)|python[23]?\s+-c\s+['\"].*?socket\.socket.*?subprocess)",
            re.IGNORECASE,
        ),
    ),
    (
        EdrRule(
            rule_id="ER-PROC-011",
            title="Execution from volatile temporary directory",
            severity="MEDIUM",
            mitre_attack="T1204.002",
            category="process",
            description="A running binary or script is executing directly from a shared or temporary staging directory (/tmp, /dev/shm, or Users\\Public).",
            fix="Verify the binary hash and publisher signature; legitimate software should run from protected system or application directories.",
        ),
        re.compile(
            r"^(?:/tmp/|/dev/shm/|/var/tmp/|.*\\users\\public\\|.*\\temp\\.*?\.(?:exe|bat|vbs|ps1|hta)(?:$|\s|[\"']))",
            re.IGNORECASE,
        ),
        None,
    ),
)

# Risky listening ports keyed by port number.
RISKY_PORTS: Dict[int, Tuple[str, str, str, str, str]] = {
    21: (
        "ER-NET-021",
        "MEDIUM",
        "T1021",
        "FTP transmits credentials and data without encryption.",
        "Disable FTP if unused or migrate to SFTP/FTPS restricted by firewall rules.",
    ),
    23: (
        "ER-NET-023",
        "HIGH",
        "T1021",
        "Telnet exposes unencrypted remote administration over the network.",
        "Disable the Telnet service immediately and replace with SSH or authenticated management.",
    ),
    445: (
        "ER-NET-445",
        "HIGH",
        "T1021.002",
        "SMB exposure on non-loopback interfaces increases lateral movement and credential relay risk.",
        "Disable file sharing if not needed, or restrict TCP 445 to trusted management subnets via firewall.",
    ),
    2375: (
        "ER-NET-2375",
        "CRITICAL",
        "T1610",
        "Unauthenticated Docker daemon API port (2375) allows remote container and host takeover if reachable.",
        "Bind the Docker daemon to a local Unix socket or enable mutual TLS on port 2376.",
    ),
    3389: (
        "ER-NET-3389",
        "HIGH",
        "T1021.001",
        "Remote Desktop Protocol (RDP) is listening on a network interface and may attract brute-force attacks.",
        "Disable RDP when unneeded, or restrict TCP/UDP 3389 behind VPN/RD Gateway with Network Level Authentication.",
    ),
    5900: (
        "ER-NET-5900",
        "HIGH",
        "T1021.005",
        "VNC screen-sharing is exposed on a non-loopback address.",
        "Bind VNC to loopback and tunnel through SSH or a VPN.",
    ),
    5985: (
        "ER-NET-5985",
        "MEDIUM",
        "T1021.006",
        "WinRM HTTP listener (5985) is active on a non-loopback interface.",
        "Restrict WinRM listeners to trusted administrative subnets or disable WinRM if unused.",
    ),
    6379: (
        "ER-NET-6379",
        "HIGH",
        "T1190",
        "Redis port 6379 is exposed beyond loopback; default Redis setups lack strong authentication.",
        "Bind Redis to 127.0.0.1, require authentication, and block external firewall access.",
    ),
    27017: (
        "ER-NET-27017",
        "HIGH",
        "T1190",
        "MongoDB port 27017 is listening beyond loopback.",
        "Bind MongoDB to loopback or private networks with authentication and TLS enabled.",
    ),
}

SUSPICIOUS_PERSISTENCE_PATH_RE = re.compile(
    r"(?:%temp%|%appdata%|\\users\\public\\|\\appdata\\local\\temp\\|/tmp/|/dev/shm/|/var/tmp/)",
    re.IGNORECASE,
)
SUSPICIOUS_PERSISTENCE_CMD_RE = re.compile(
    r"(?:powershell[^\n]*(?:-enc(?!oding)|-w\s+hidden|downloadstring|iex)|mshta\b|wscript\b|cscript\b|rundll32[^\n]*javascript:|(?:curl|wget)\s+[^\n]*\|\s*(?:sh|bash))",
    re.IGNORECASE,
)


def evaluate_process_rules(processes: Sequence[Dict[str, Any]]) -> List[Finding]:
    findings: List[Finding] = []
    seen_keys: set = set()
    for proc in processes:
        pid = proc.get("pid")
        name = str(proc.get("name") or "")
        exe = str(proc.get("executable_path") or "")
        cmdline = str(proc.get("command_line") or "")
        subject_exe = exe or cmdline.lstrip("\"' ") or name
        for rule, target_re, cmd_re in PROCESS_RULES:
            if not target_re.search(subject_exe) and not target_re.search(name):
                continue
            if cmd_re is not None and not cmd_re.search(cmdline):
                continue
            dedup_key = (rule.rule_id, pid, cmdline[:120])
            if dedup_key in seen_keys:
                continue
            seen_keys.add(dedup_key)
            findings.append(
                Finding(
                    rule_id=rule.rule_id,
                    title=f"{rule.title} (PID {pid}: {name or 'unknown'})",
                    severity=rule.severity,
                    description=rule.description,
                    fix=rule.fix,
                    category=rule.category,
                    mitre_attack=rule.mitre_attack,
                    evidence={
                        "pid": pid,
                        "ppid": proc.get("ppid"),
                        "process_name": name,
                        "executable_path": exe,
                        "command_line": cmdline[:400],
                    },
                )
            )
    return findings


def evaluate_network_rules(listeners: Sequence[Dict[str, Any]]) -> List[Finding]:
    findings: List[Finding] = []
    seen: set = set()
    for listener in listeners:
        port = listener.get("local_port")
        if not isinstance(port, int) or port not in RISKY_PORTS:
            continue
        bind_scope = str(listener.get("bind_scope") or "unknown")
        if bind_scope == "loopback":
            continue
        rule_id, base_severity, mitre_id, desc, fix = RISKY_PORTS[port]
        proto = str(listener.get("protocol") or "TCP").upper()
        local_addr = str(listener.get("local_address") or "*")
        key = (rule_id, proto, local_addr, port)
        if key in seen:
            continue
        seen.add(key)
        proc_name = str(listener.get("process_name") or "unknown")
        pid = listener.get("pid")
        severity = base_severity
        findings.append(
            Finding(
                rule_id=rule_id,
                title=f"Risky port listening ({proto}/{port} on {local_addr})",
                severity=severity,
                description=f"{desc} Bound scope: {bind_scope}. Process: {proc_name} (PID {pid}).",
                fix=fix,
                category="network",
                mitre_attack=mitre_id,
                evidence={
                    "protocol": proto,
                    "local_address": local_addr,
                    "local_port": port,
                    "bind_scope": bind_scope,
                    "pid": pid,
                    "process_name": proc_name,
                },
            )
        )
    return findings


def evaluate_persistence_rules(entries: Sequence[Dict[str, Any]]) -> List[Finding]:
    findings: List[Finding] = []
    seen: set = set()
    for entry in entries:
        command = str(entry.get("command") or "")
        location = str(entry.get("location") or "")
        name = str(entry.get("name") or "unnamed")
        if not command:
            continue
        matched_cmd = SUSPICIOUS_PERSISTENCE_CMD_RE.search(command)
        matched_path = SUSPICIOUS_PERSISTENCE_PATH_RE.search(command) or SUSPICIOUS_PERSISTENCE_PATH_RE.search(location)
        if not matched_cmd and not matched_path:
            continue
        severity = "HIGH" if matched_cmd else "MEDIUM"
        rule_id = "ER-PERS-002" if matched_cmd else "ER-PERS-001"
        key = (rule_id, location, name, command[:120])
        if key in seen:
            continue
        seen.add(key)
        findings.append(
            Finding(
                rule_id=rule_id,
                title=f"Suspicious persistence entry: {name}",
                severity=severity,
                description=(
                    f"Persistence item '{name}' at '{location}' executes from a user-writable/temporary path "
                    "or uses a script/living-off-the-land interpreter."
                ),
                fix="Verify whether this startup item belongs to an approved application. Remove unauthorized entries and inspect the referenced file.",
                category="persistence",
                mitre_attack="T1547.001",
                evidence={
                    "name": name,
                    "location": location,
                    "kind": entry.get("kind"),
                    "command": command[:400],
                },
            )
        )
    return findings


def sort_findings(findings: Iterable[Finding]) -> List[Finding]:
    return sorted(
        findings,
        key=lambda item: (SEVERITY_RANK.get(item.severity.upper(), 99), item.rule_id, item.title),
    )


def compute_risk_score(findings: Sequence[Finding]) -> Tuple[int, str]:
    raw_score = 0
    for item in findings:
        raw_score += SEVERITY_WEIGHT.get(item.severity.upper(), 0)
    score = min(100, raw_score)
    has_critical = any(item.severity.upper() == "CRITICAL" for item in findings)
    has_high = any(item.severity.upper() == "HIGH" for item in findings)
    if has_critical or score >= 60:
        level = "CRITICAL"
    elif has_high or score >= 25:
        level = "HIGH"
    elif score >= 8:
        level = "MEDIUM"
    else:
        level = "LOW"
    return score, level
