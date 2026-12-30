import { CheckCircle2, CircleAlert } from "lucide-react";
import type { FlawResult } from "@/lib/benchmark-results";

export function CatchBoard({ flaws, labelledBy }: { flaws: readonly FlawResult[]; labelledBy: string }) {
  return (
    <ul className="catch-board" aria-labelledby={labelledBy}>
      {flaws.map(([name, , caught]) => {
        const Icon = caught ? CheckCircle2 : CircleAlert;
        return (
          <li key={name} data-missed={caught ? undefined : ""}>
            <Icon size={19} aria-hidden />
            <span><b>{caught ? "Caught" : "Missed"}</b>{name}</span>
          </li>
        );
      })}
    </ul>
  );
}
