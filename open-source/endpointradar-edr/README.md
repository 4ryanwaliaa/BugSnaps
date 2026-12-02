# EndpointRadar EDR (`endpointradar-edr`)

Local **Apache-2.0** endpoint detection, telemetry, file integrity monitoring (FIM), and host security posture scanner built for BugSnaps **EndpointRadar (EDR)**.

> **Local-only distribution note:** This package is maintained locally inside `open-source/endpointradar-edr/` and is not published to PyPI or external package registries. Run it directly from source without installation, or install into a virtual environment that provides `setuptools>=64.0`.

## Capabilities

- **Zero mandatory dependencies**: Uses Python `>=3.9` standard library only (`psutil` is strictly optional via `try/except ImportError`). Tested on Python 3.9 and Python 3.13.
- **Process & LOLBin detection (`process_monitor.py`, `rules.py`)**: Enumerates active processes and command lines across Windows (CIM `Win32_Process` + `tasklist` fallback), Linux (`/proc` + `ps`), and macOS (`ps`), matching MITRE ATT&CK-mapped rules for encoded PowerShell, `certutil`, `mshta`, `rundll32`, `regsvr32`, `bitsadmin`, `wmic`, and suspicious POSIX shells.
- **Network socket posture (`network_posture.py`)**: Enumerates listening TCP/UDP sockets with PID-to-process correlation (`netstat`, `ss`, `lsof`, `/proc/net/tcp`), classifies `loopback` vs. `wildcard` (`0.0.0.0`/`::`) vs. `interface` binds, and flags risky exposed services (`445`, `3389`, `23`, `21`, `5900`, `5985`, `2375`, `6379`, `27017`).
- **Persistence audit (`persistence.py`)**: Inspects Windows `Run`/`RunOnce` registry keys (`winreg`), Startup folders, and scheduled tasks (`schtasks`), as well as Linux cron/systemd/autostart and macOS `LaunchAgents`/`LaunchDaemons`.
- **File Integrity Monitoring (`file_integrity.py`)**: Builds SHA-256 baselines (`fim init`) and detects added, modified, deleted, permission-changed, or unreadable files (`fim check`).
- **Host posture (`host_posture.py`)**: Checks Microsoft Defender / SecurityCenter2 antivirus, Defender Tamper Protection, Windows Firewall profiles, patch age, Secure Boot, and drive encryption (gracefully returning `"unknown"` and visibility warnings when run without elevation), with Linux and macOS fallbacks.
- **Workspace JSON & SARIF 2.1.0 export (`exporters.py`)**: Generates JSON reports 100% compatible with the EndpointRadar browser workspace (`/endpointradar/app`) and `run-agent.ps1` (`hostname`, `device_id`, `target_ip`, `risk_score`, `risk_level`, `vulnerabilities`, `antivirus`, `firewall.profiles`, `patches`, `device_protection`, `posture_checks`), plus `edr_telemetry` and standard **SARIF 2.1.0**.

## Local Usage

Run directly from repository source with zero installation or environment variables (works on Python 3.9+ and 3.13+ across PowerShell, `cmd`, and Bash):

```powershell
python open-source/endpointradar-edr/src/endpointradar_edr scan --format json --no-save --quiet --output scan.json
python open-source/endpointradar-edr/src/endpointradar_edr scan --format sarif --output scan.sarif
python open-source/endpointradar-edr/src/endpointradar_edr processes --suspicious-only
python open-source/endpointradar-edr/src/endpointradar_edr network
python open-source/endpointradar-edr/src/endpointradar_edr persistence
python open-source/endpointradar-edr/src/endpointradar_edr posture

# File Integrity Monitoring (FIM)
python open-source/endpointradar-edr/src/endpointradar_edr fim init --paths .\config --baseline fim-baseline.json
python open-source/endpointradar-edr/src/endpointradar_edr fim check --baseline fim-baseline.json --fail-on-drift
```

Or run as a module via `PYTHONPATH`:

```powershell
# PowerShell
$env:PYTHONPATH = "open-source/endpointradar-edr/src"
python -m endpointradar_edr scan --format text
```

```bash
# Bash / sh
PYTHONPATH=open-source/endpointradar-edr/src python -m endpointradar_edr scan --format text
```

Optional: if you use a virtual environment with `setuptools>=64.0` (PEP 660 editable build support), you can install locally without `--no-build-isolation`:

```powershell
python -m pip install -e ./open-source/endpointradar-edr
endpointradar-edr scan --format text
```

## Running Tests

```powershell
python -m unittest discover -s open-source/endpointradar-edr/tests -v
```

## Scope & Limitations

EndpointRadar EDR performs point-in-time local collection and deterministic rule evaluation. Running without Administrator or `root` privileges can limit command-line visibility on protected system processes or restrict BitLocker/Secure Boot probes; any limited-visibility checks are reported in `warnings[]` with `"unknown"` states rather than guessed. Only scan systems you own or have explicit authorization to assess.
