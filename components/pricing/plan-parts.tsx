import { ShieldCheck } from "lucide-react";
import type { IncludedIn, ToolCycle } from "@/lib/mypentest/types";
import { cn } from "@/lib/utils";
import { day } from "./subscription-format";

/** Pieces that every plan panel shares: MyPentest, PhishLens, EndpointRadar, Pro and Agency. */

export function CycleChoice({ cycles, value, onChange, priceOf, disabled }: {
  cycles: ToolCycle[];
  value: ToolCycle;
  onChange: (cycle: ToolCycle) => void;
  priceOf: (cycle: ToolCycle) => string;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label="Billing period" className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-background p-1 text-xs">
      {cycles.map((cycle) => (
        <button key={cycle} type="button" aria-pressed={value === cycle} disabled={disabled} onClick={() => onChange(cycle)}
          className={cn("min-h-11 rounded-xl px-2 py-1.5 transition-colors disabled:opacity-60", value === cycle ? "bg-primary text-white" : "text-muted hover:text-foreground")}>
          <span className="block">{cycle === "yearly" ? "Yearly" : "Monthly"}</span>
          <span className="block font-semibold">{priceOf(cycle)}</span>
        </button>
      ))}
    </div>
  );
}

/** Shown in place of a tool's own checkout while BugSnaps Pro or Agency opens it. */
export function IncludedNotice({ tool, included, className }: { tool: string; included: IncludedIn; className?: string }) {
  return (
    <section aria-label={`${tool} plan`} className={cn("flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-primary/[0.12] p-5 sm:p-6", className)}>
      <div className="max-w-xl">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />{tool}
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">Included in your {included.name} plan</h2>
        <p className="mt-2 text-[14.5px] text-muted">Open until <strong className="text-foreground">{day(included.until)}</strong>. There is nothing else to buy here.</p>
      </div>
      <a href={`/plans/${included.product}`} className="inline-flex min-h-11 items-center text-sm font-medium text-accent hover:underline">Manage your plan</a>
    </section>
  );
}
