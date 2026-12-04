"""The desktop bridge runs a fixed operation and exchanges JSON over standard I/O."""
import json
import sys
import traffic
import collector
import inventory

INVENTORY = {"network_neighbors": inventory.network_neighbors, "bluetooth_devices": inventory.bluetooth_devices,
             "router_clients": inventory.router_clients}
COMMANDS = {"capture_interfaces":traffic.capture_interfaces,"capture_sample":traffic.capture_sample,"adapter_counters": inventory.adapter_counters, "posture_report": inventory.posture_report,
            "pair_collector": collector.pair_collector, "unpair_collector": collector.unpair_collector,
            "sync_inventory": collector.sync_inventory, "collector_status": collector.collector_status}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        raw = sys.stdin.buffer.read(8193)
        if len(raw) > 8192:
            raise ValueError("Request is too large.")
        args = json.loads(raw or b"{}")
        operation = sys.argv[1]
        if operation in INVENTORY:
            result = collector.record_if_paired(INVENTORY[operation](**args))
        else:
            result = COMMANDS[operation](**args)
        json.dump({"ok": True, "result": result}, sys.stdout, ensure_ascii=False)
    except (ValueError, FileNotFoundError) as exc:
        # Expose our own validation messages. Suppress paths, OS internals and external payloads.
        error = str(exc) if type(exc) is ValueError else "This source needs an operating-system component that is unavailable."
        print(json.dumps({"ok": False, "error": error[:300]}))
    except Exception:
        print(json.dumps({"ok": False, "error": "Collector unavailable. Check OS permissions, the credential store, and device access."}))


if __name__ == "__main__":
    main()

