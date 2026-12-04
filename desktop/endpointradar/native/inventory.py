"""Read-only observations from the selected computer and an explicitly configured router."""
import asyncio
import csv
import ipaddress
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import urllib.parse
from datetime import datetime, timezone


def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def run(argv, timeout=15):
    proc = subprocess.run(argv, stdin=subprocess.DEVNULL, capture_output=True, timeout=timeout,
                          text=True, encoding="utf-8", errors="replace",
                          creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if proc.returncode:
        raise ValueError(f"{os.path.basename(argv[0])} could not read this source. Check device access.")
    return proc.stdout


def powershell(script):
    binary = os.path.join(os.environ["SystemRoot"], "System32", "WindowsPowerShell", "v1.0", "powershell.exe")
    return run([binary, "-NoProfile", "-NonInteractive", "-Command",
                "[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false); $ErrorActionPreference='Stop'; " + script], 35)


def device(name="", address="", kind="unknown", interface="", state=""):
    return {k: str(v or "")[:128] for k, v in dict(name=name, address=address, kind=kind,
                                                     interface=interface, state=state).items()}


def snapshot(source, devices, warnings=None):
    warnings = list(warnings or [])
    unique = {}
    for row in devices:
        unique[(row["address"], row["interface"]) if row["address"] else (row["name"], row["interface"])] = row
    rows = list(unique.values())
    if len(rows) > 500:
        warnings.append(f"Showing 500 of {len(rows)} records.")
    return {"source": source, "capturedAt": timestamp(), "devices": rows[:500], "warnings": warnings}


def neighbor_rows():
    system = platform.system()
    if system == "Windows":
        rows = json.loads(powershell("ConvertTo-Json -Compress -InputObject @(Get-NetNeighbor | Select-Object IPAddress,LinkLayerAddress,InterfaceAlias,@{n='Status';e={$_.State.ToString()}})"))
        for r in rows:
            if r["Status"] not in ("Unreachable", "Incomplete", "Permanent"):
                yield r["IPAddress"], r["LinkLayerAddress"], r["InterfaceAlias"], r["Status"]
    elif system == "Linux":
        rows = json.loads(run(["ip", "-j", "neigh", "show"]))
        for r in rows:
            if r.get("lladdr"):
                yield r["dst"], r["lladdr"], r["dev"], ", ".join(r.get("state", []))
    else:
        for line in run(["/usr/sbin/arp", "-an"]).splitlines():
            match = re.search(r"\(([\d.]+)\) at ([\da-f:]+) on (\S+)", line, re.I)
            if match:
                yield (*match.groups(), "cached")


def network_neighbors():
    rows = []
    for address, mac, interface, state in neighbor_rows():
        ip = ipaddress.ip_address(address.split("%")[0])
        if ip.is_multicast or ip.is_unspecified or ip.is_loopback or not mac:
            continue
        first = mac.replace("-", ":").split(":")[0]
        if len(first) > 2 or int(first, 16) & 1:
            continue
        rows.append(device(address=address, interface=interface, state=state))
    return snapshot("neighbors", rows, ["Cached network neighbors can include wired devices."])


def paired_bluetooth():
    if sys.platform == "win32":
        async def paired_windows():
            from winrt.windows.devices.bluetooth import BluetoothDevice, BluetoothLEDevice
            from winrt.windows.devices.enumeration import DeviceInformation
            rows = {}
            for cls in (BluetoothDevice, BluetoothLEDevice):
                selector = cls.get_device_selector_from_pairing_state(True)
                for info in await DeviceInformation.find_all_async_aqs_filter(selector):
                    # The AEP ID normally ends with the remote Bluetooth address.
                    match = re.search(r"([0-9A-F]{2}(?::[0-9A-F]{2}){5})$", info.id, re.I)
                    address = match.group(1).upper() if match else info.id
                    rows[address] = device(info.name, address, interface="Bluetooth", state="paired")
            return list(rows.values())
        return asyncio.run(paired_windows())
    if sys.platform == "darwin":
        data = json.loads(run(["/usr/sbin/system_profiler", "SPBluetoothDataType", "-json"], 25))
        rows = []
        for adapter in data.get("SPBluetoothDataType", []):
            for key in ("device_connected", "device_not_connected"):
                for group in adapter.get(key, []):
                    for name, info in group.items():
                        if isinstance(info, dict):
                            rows.append(device(name, info.get("device_address"), interface="Bluetooth",
                                               state="connected" if key == "device_connected" else "known"))
        return rows
    return [device(name, address.upper(), interface="Bluetooth", state="paired")
            for address, name in re.findall(r"^Device ([\da-f:]+) (.+)$", run(["bluetoothctl", "devices", "Paired"]), re.M | re.I)]


def bluetooth_devices():
    warnings = []
    try:
        paired = paired_bluetooth()
    except Exception:
        warnings.append("Paired devices unavailable. Check Bluetooth settings and device permissions.")
        paired = []
    try:
        from bleak import BleakScanner
        discovered = asyncio.run(BleakScanner.discover(timeout=5, return_adv=True))
    except Exception:
        warnings.append("Nearby discovery unavailable. Turn on Bluetooth and allow nearby device access.")
        discovered = {}
    items = {r["address"]: r for r in paired}
    for observed, advertisement in discovered.values():
        address = observed.address.upper()
        prior = items.get(address)
        items[address] = device(advertisement.local_name or observed.name or (prior or {}).get("name"),
                                address, interface="Bluetooth", state="paired, nearby" if prior and prior["state"] == "paired" else "nearby")
    return snapshot("bluetooth", items.values(), warnings)


def adapter_counters():
    import psutil
    adapters = []
    for name, c in psutil.net_io_counters(pernic=True).items():
        adapters.append(dict(name=name, rxBytes=c.bytes_recv, txBytes=c.bytes_sent,
                             rxPackets=c.packets_recv, txPackets=c.packets_sent))
    return {"capturedAt": timestamp(), "adapters": adapters}


def router_url(host):
    host = str(host).strip()
    parts = urllib.parse.urlsplit(host if "://" in host else "https://" + host)
    port = parts.port
    if (parts.scheme != "https" or not parts.hostname or parts.username is not None
            or parts.password is not None or parts.path not in ("", "/") or parts.query or parts.fragment
            or not re.fullmatch(r"[a-zA-Z0-9.:\[\]-]+", parts.hostname) or (port is not None and port < 1)):
        raise ValueError("Enter the HTTPS hostname or IP address of the MikroTik access point.")
    return f"https://{parts.netloc}/rest/interface/wifi/registration-table"


def router_clients(host, username, password):
    import requests
    url = router_url(host)
    if not isinstance(username, str) or not username or not isinstance(password, str) or not password:
        raise ValueError("Enter a read-only router username and password.")
    # Use the operating system trust store for private office CAs, when packaged.
    import truststore
    truststore.inject_into_ssl()
    with requests.Session() as session:
        session.trust_env = False
        try:
            with session.get(url, auth=(username, password), allow_redirects=False, stream=True,
                             timeout=(5, 10), headers={"Accept": "application/json"}) as response:
                if response.status_code != 200:
                    raise ValueError(f"Router returned HTTP {response.status_code}. Verify HTTPS, WiFi package and read-only API access.")
                buf = bytearray()
                for chunk in response.iter_content(16384):
                    buf.extend(chunk)
                    if len(buf) > 2_000_000:
                        raise ValueError("Router reply exceeds the size limit. Import a client CSV.")
        except requests.RequestException:
            raise ValueError("Cannot reach the access point over trusted HTTPS. Check its address and certificate or import a CSV.") from None
    rows = json.loads(buf)
    if not isinstance(rows, list) or any(not isinstance(r, dict) or not r.get("mac-address") for r in rows):
        raise ValueError("The router returned an unrecognized Wi-Fi registration table.")
    return snapshot("router", [device(r.get("comment"), r["mac-address"], interface=r.get("interface"), state="connected") for r in rows])


def posture_report():
    from endpointradar_edr.cli import run_full_scan
    from endpointradar_edr.exporters import to_json
    return json.loads(to_json(run_full_scan(), compact=True, max_bytes=120000))

