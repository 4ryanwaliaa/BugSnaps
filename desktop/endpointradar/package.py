"""Prepare the scanner sidecar and icons for a native Tauri build on this OS."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from PIL import Image

here = Path(__file__).resolve().parent
repo = here.parents[1]
tauri = here / "src-tauri"
target = next(line.split(": ", 1)[1] for line in subprocess.check_output(["rustc", "-vV"], text=True).splitlines() if line.startswith("host:"))
icons = tauri / "icons"
icons.mkdir(exist_ok=True)
with Image.open(repo / "public" / "apple-icon.png") as source:
    image = source.convert("RGBA")
    for size in (32, 128):
        image.resize((size, size), Image.Resampling.LANCZOS).save(icons / f"{size}x{size}.png")
    image.save(icons / "icon.ico")
    image.save(icons / "icon.icns")
suffix = ".exe" if sys.platform == "win32" else ""
with tempfile.TemporaryDirectory() as directory:
    command = [sys.executable, "-m", "PyInstaller", "--noconfirm", "--clean", "--onefile",
               "--name", "radar-collector", "--paths", str(repo / "open-source/endpointradar-edr/src"),
               "--collect-all", "bleak", "--collect-all", "keyring", "--collect-submodules", "endpointradar_edr",
               "--distpath", directory + "/dist", "--workpath", directory + "/work", "--specpath", directory]
    if sys.platform == "win32":
        command += ["--collect-all", "winrt"]
    subprocess.run(command + [str(here / "native" / "entry.py")], check=True)
    output = tauri / "binaries"
    output.mkdir(exist_ok=True)
    shutil.copy2(Path(directory, "dist", "radar-collector" + suffix), output / ("radar-collector-" + target + suffix))

