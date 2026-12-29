"""
Writes lib/mypentest/assurance/engine-checks.ts from the MyPentest engine.

Run it after the engine gains, loses or renames a check:

    python scripts/generate-engine-checks.py <path to MyPentest/services/scanner>

Comparing two scans depends on this list, so it is copied from the engine's own
registry instead of being kept by hand. scripts/check-assurance.cjs then fails
until every new rule has its own explanation.
"""

import json
import re
import sys
from pathlib import Path

if len(sys.argv) != 2:
    sys.exit("usage: python scripts/generate-engine-checks.py <path to services/scanner>")
sys.path.insert(0, str(Path(sys.argv[1]).resolve() / "src"))

from scanner import correlate  # noqa: E402
from scanner.assessment_coverage import CATEGORIES  # noqa: E402
from scanner.plugins.registry import default_registry  # noqa: E402

target = Path(__file__).resolve().parents[1] / "lib/mypentest/assurance/engine-checks.ts"
current = target.read_text(encoding="utf8")
marker = "export const ENGINE_CHECKS: readonly EngineCheck[] = [\n"
header = current.replace("\r\n", "\n").split(marker)[0]

lines = []
for plugin in sorted(default_registry().all(), key=lambda item: item.manifest.id):
    check = plugin.manifest
    rules = ", ".join(json.dumps(rule) for rule in sorted(check.emits))
    lines.append(
        f"  {{ id: {json.dumps(check.id)}, name: {json.dumps(check.name)}, "
        f"tier: {json.dumps(getattr(check.tier, 'value', str(check.tier)))}, rules: [{rules}] }},"
    )

chains = sorted(set(re.findall(r'\bid="(chain\.[a-z-]+)"', Path(correlate.__file__).read_text(encoding="utf8"))))
combined = (
    "\n/** The rules that join findings which are worse together. Each has a plain version in together.ts. */\n"
    f"export const ENGINE_CHAINS: readonly string[] = [{', '.join(json.dumps(name) for name in chains)}];\n"
)
areas = (
    "\n/** The kinds of weaknesses that every scan sums up. Each has a plain version in areas.ts. */\n"
    f"export const ENGINE_AREAS: readonly string[] = [{', '.join(json.dumps(item[0]) for item in CATEGORIES)}];\n"
)
target.write_bytes((header + marker + "\n".join(lines) + "\n];\n" + combined + areas).encode("utf8"))
print(f"{len(lines)} checks and {len(chains)} combined rules, and {len(CATEGORIES)} areas, written to {target.name}")
