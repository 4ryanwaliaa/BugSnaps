"""Bounded, per-user outbound inventory queue. Pairing is the only enrollment path."""
import json
import os
import re
import sqlite3
import sys
import time
from contextlib import closing, contextmanager
from pathlib import Path

from inventory import network_neighbors

ORIGIN = "https://bugsnaps.in/endpointradar/api"
SERVICE = "in.bugsnaps.endpointradar"
LABEL = "collector"
MAX_BYTES = 128 * 1024
MAX_PENDING = 672   # Seven days of 15-minute neighbor updates.
MAX_AGE = 7 * 86400


def vault():
    if sys.platform == "win32":
        from keyring.backends.Windows import WinVaultKeyring
        return WinVaultKeyring()
    if sys.platform == "darwin":
        from keyring.backends.macOS import Keyring
        return Keyring()
    from keyring.backends.SecretService import Keyring
    return Keyring()


def credential():
    data = vault().get_password(SERVICE, LABEL)
    return json.loads(data) if data else None


@contextmanager
def storage():
    from platformdirs import user_data_dir
    folder = Path(user_data_dir("EndpointRadar", "BugSnaps"))
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    with closing(sqlite3.connect(folder / "outbox.sqlite3", timeout=10)) as db, db:
        db.execute("pragma secure_delete=ON")
        db.execute("create table if not exists outbox (id integer primary key, owner text not null, source text not null, captured text not null, body blob not null, added integer not null, unique(owner,source,captured))")
        db.execute("create table if not exists state (id integer primary key check (id=1), last_sent text, notice text)")
        db.execute("insert or ignore into state (id) values (1)")
        yield db


def service_request(path, payload, secret=None):
    import requests
    headers = {"Content-Type": "application/json"}
    if secret:
        headers["Authorization"] = "Bearer " + secret
    try:
        with requests.Session() as session:
            response = session.post(ORIGIN + path, data=payload, headers=headers,
                                    timeout=(5, 12), allow_redirects=False)
    except requests.RequestException:
        raise ValueError("BugSnaps is unreachable. Check your network and retry.") from None
    return response


def pair_collector(code):
    if not isinstance(code, str) or not re.fullmatch(r"[0-9a-fA-F]{32}", code):
        raise ValueError("Enter the 32-character pairing code from your workspace.")
    store = vault()
    if store.get_password(SERVICE, LABEL):
        raise ValueError("Unpair the current workspace before pairing another one.")
    with storage() as db:
        db.execute("delete from outbox")
        db.execute("update state set last_sent=null, notice=null")
    response = service_request("/pair", json.dumps({"code": code.lower()}).encode())
    if response.status_code not in (200, 201):
        raise ValueError(f"Pairing failed (HTTP {response.status_code}). Request a fresh code in the workspace.")
    result = response.json()
    if (any(not isinstance(result.get(k), str) or not re.fullmatch(r"[0-9a-f]{36}", result[k])
            for k in ("workspaceId", "deviceId")) or not isinstance(result.get("secret"), str)
            or not 32 <= len(result["secret"]) <= 256):
        raise ValueError("The service returned an invalid enrollment.")
    store.set_password(SERVICE, LABEL, json.dumps({k: result[k] for k in ("workspaceId", "deviceId", "secret")}))
    return collector_status()


def unpair_collector():
    store = vault()
    if store.get_password(SERVICE, LABEL):
        store.delete_password(SERVICE, LABEL)
    with storage() as db:
        db.execute("delete from outbox")
        db.execute("update state set last_sent=null, notice=null")
    return {"paired": False, "pending": 0}


def collector_status():
    creds = credential()
    if not creds:
        return {"paired": False, "pending": 0}
    with storage() as db:
        pending = db.execute("select count(*) from outbox where owner=?", (creds["deviceId"],)).fetchone()[0]
        last, notice = db.execute("select last_sent, notice from state where id=1").fetchone()
    return {"paired": True, "workspaceId": creds["workspaceId"], "deviceId": creds["deviceId"],
            "pending": pending, "lastSentAt": last, "notice": notice}


def bounded_body(scan):
    scan = {**scan, "devices": list(scan["devices"]), "warnings": list(scan["warnings"])}
    def encode():
        return json.dumps(scan, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    body = encode()
    if len(body) > MAX_BYTES:
        scan["warnings"].append("Device rows were truncated to fit the 128 KiB sync limit.")
        while len(body) > MAX_BYTES and scan["devices"]:
            del scan["devices"][-max(1, len(scan["devices"]) // 10):]
            body = encode()
    return body


def queue_scan(scan, creds):
    with storage() as db:
        stale = db.execute("delete from outbox where added < ?", (time.time() - MAX_AGE,)).rowcount
        db.execute("insert or ignore into outbox (owner,source,captured,body,added) values (?,?,?,?,?)",
                   (creds["deviceId"], scan["source"], scan["capturedAt"], bounded_body(scan), int(time.time())))
        dropped = db.execute("delete from outbox where id not in (select id from outbox order by id desc limit ?)",
                             (MAX_PENDING,)).rowcount
        if stale or dropped:
            db.execute("update state set notice=?", ("Offline history exceeded its seven-day or size limit.",))


def record_if_paired(scan):
    try:
        creds = credential()
        if creds:
            queue_scan(scan, creds)
    except Exception:
        scan["warnings"].append("Sync unavailable. Check the OS credential store and free disk space.")
    return scan


def sync_inventory():
    creds = credential()
    if not creds:
        return {"paired": False, "pending": 0}
    try:
        queue_scan(network_neighbors(), creds)
    except (OSError, ValueError, RuntimeError):
        with storage() as db:
            db.execute("update state set notice=?", ("Local neighbor source unavailable.",))
    wid, did = creds["workspaceId"], creds["deviceId"]
    for _ in range(24):
        with storage() as db:
            row = db.execute("select id,body,captured from outbox where owner=? order by id limit 1", (did,)).fetchone()
        if not row:
            break
        response = service_request(f"/inventory/{wid}/{did}", row[1], creds["secret"])
        with storage() as db:
            if response.status_code in (200, 201, 202, 204):
                db.execute("delete from outbox where id=?", (row[0],))
                db.execute("update state set last_sent=?", (row[2],))
            elif response.status_code in (400, 409, 413, 422):
                db.execute("delete from outbox where id=?", (row[0],))
                db.execute("update state set notice=?", (f"The service rejected one report (HTTP {response.status_code}).",))
            else:
                db.execute("update state set notice=?", (f"Upload paused (HTTP {response.status_code}). Check enrollment and connectivity.",))
                break
    return collector_status()

