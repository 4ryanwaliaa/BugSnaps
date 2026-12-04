"""Open the produced installer and exercise its own collector in an isolated directory."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile


def inspect_collector(root):
    name = "radar-collector.exe" if sys.platform == "win32" else "radar-collector"
    helpers = [file for file in root.rglob(name) if file.is_file()]
    if len(helpers) != 1:
        raise RuntimeError(f"Expected one installed collector, found {len(helpers)}")
    result = subprocess.run(
        [str(helpers[0]), "adapter_counters"], input="{}", text=True,
        capture_output=True, check=True, timeout=60,
    )
    reply = json.loads(result.stdout)
    adapters = reply.get("result", {}).get("adapters", [])
    if not reply.get("ok") or not adapters:
        raise RuntimeError("Packaged collector did not return any adapter counters")
    if any(not isinstance(row.get("rxBytes"), int) for row in adapters):
        raise RuntimeError("Invalid packaged adapter counters")
    print(f"Read counters for {len(adapters)} adapters using the packaged collector.")


def verify(installer):
    with tempfile.TemporaryDirectory(prefix="endpoint-package-") as temp:
        layout = Path(temp, "layout")
        layout.mkdir()
        if sys.platform == "darwin":
            subprocess.run(["hdiutil", "attach", str(installer), "-nobrowse", "-readonly",
                            "-mountpoint", str(layout)], check=True)
            try:
                inspect_collector(layout)
            finally:
                subprocess.run(["hdiutil", "detach", str(layout)], check=True)
        elif sys.platform == "win32":
            subprocess.run(["msiexec.exe", "/a", str(installer), "/qn", "TARGETDIR=" + str(layout)], check=True)
            inspect_collector(layout)
        else:
            subprocess.run(["dpkg-deb", "-x", str(installer), str(layout)], check=True)
            inspect_collector(layout)
    with installer.open("rb") as stream:
        print(f"{hashlib.file_digest(stream, 'sha256').hexdigest()}  {installer.name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("installer", nargs="?", type=Path)
    args = parser.parse_args()
    bundle = Path(__file__).resolve().parent / "src-tauri/target/release/bundle"
    pattern = {"darwin": "dmg/*.dmg", "win32": "msi/*.msi"}.get(sys.platform, "deb/*.deb")
    installer, = [args.installer] if args.installer else list(bundle.glob(pattern))
    verify(installer.resolve(strict=True))
