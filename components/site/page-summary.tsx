import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The "In short" box: what a page says, before the detail. `data-ai-summary`
 * marks the one summary on each page, as the breach cards already do, so
 * scripts/check-page-summaries.cjs can confirm that no page is missing one.
 */
export function PageSummary({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <aside
      aria-label="In short"
      data-ai-summary="page-summary"
      className={cn("max-w-3xl rounded-2xl border border-accent/20 bg-accent/[0.04] p-5 sm:p-6", className)}
    >
      <p className="font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-accent">In short</p>
      <p className="mt-2.5 text-[16px] leading-relaxed text-foreground/90">{children}</p>
    </aside>
  );
}
