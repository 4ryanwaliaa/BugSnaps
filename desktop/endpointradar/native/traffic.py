"""Short, local header samples. Only the user-selected interface is observed."""
import base64
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from inventory import adapter_counters, run

def pktmon():
    return os.path.join(os.environ["SystemRoot"], "System32", "pktmon.exe")

def capture_interfaces():
    if sys.platform == "win32":
        return {"mode":"component","listing":run([pktmon(),"list"])}
    return {"mode":"adapter","listing":"", "adapters":[r["name"] for r in adapter_counters()["adapters"]]}

def capture_sample(interface):
    with tempfile.TemporaryDirectory(prefix="endpoint-traffic-") as folder:
        capture=Path(folder,"sample.pcap")
        if sys.platform == "win32":
            if not isinstance(interface,str) or not re.fullmatch(r"[1-9][0-9]{0,5}",interface):
                raise ValueError("Choose a component ID from the local Packet Monitor adapter list.")
            etl=str(Path(folder,"sample.etl"))
            # Start fails if another session owns Packet Monitor. Stop only our successful session.
            run([pktmon(),"start","--capture","--comp",interface,"--pkt-size","64","--file-name",etl,"--file-size","1"])
            try:
                time.sleep(5)
            finally:
                run([pktmon(),"stop"])
            run([pktmon(),"etl2pcap",etl,"--out",str(capture),"--component-id",interface])
        else:
            if interface not in [a["name"] for a in adapter_counters()["adapters"]]:
                raise ValueError("Choose an available local adapter.")
            tool=shutil.which("tcpdump")
            if not tool:
                raise ValueError("Install tcpdump to sample this adapter, or open a saved capture.")
            with subprocess.Popen([tool,"-p","-n","-U","-i",interface,"-s","64","-c","2048","-w",str(capture)],
                                  stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) as child:
                try:
                    child.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    child.send_signal(signal.SIGINT)
                    try: child.wait(timeout=3)
                    except subprocess.TimeoutExpired: child.kill();child.wait()
                if child.returncode not in (0,-signal.SIGINT):
                    raise ValueError("Capture permission is unavailable. Open a saved PCAP or check OS capture permissions.")
        if not capture.is_file() or capture.stat().st_size>4*1024*1024:
            raise ValueError("Could not read a bounded capture. Import a smaller saved file.")
        return {"capture":base64.b64encode(capture.read_bytes()).decode("ascii"),"interface":interface}

