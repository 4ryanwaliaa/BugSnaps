import { Bug, type BugKind } from "@/components/home/bugs";
import type { FlawResult } from "@/lib/benchmark-results";

const KINDS: readonly [BugKind, string][] = [["beetle", "#ffd02e"], ["spider", "#b7a2ff"], ["ladybird", "#ff8a6b"], ["ant", "#5fd9a9"], ["tick", "#86c5ff"], ["moth", "#ff9fc2"]];

/** One bug for each planted flaw: in colour when the scan caught it, an empty outline when it got away. */
export function CatchBoard({ flaws, labelledBy }: { flaws: readonly FlawResult[]; labelledBy: string }) {
  return (
    <ul className="catch-board" aria-labelledby={labelledBy}>
      {flaws.map(([name, , caught], i) => {
        const [kind, color] = KINDS[i % KINDS.length];
        return (
          <li key={name} data-missed={caught ? undefined : ""}>
            <Bug kind={kind} color={caught ? color : "transparent"} />
            <span><b>{caught ? "Caught" : "Missed"}</b>{name}</span>
          </li>
        );
      })}
    </ul>
  );
}
