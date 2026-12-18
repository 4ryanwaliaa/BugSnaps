import type { BreachSummary } from "@/lib/blog";

export function BreachSummaryCard({
  summary,
  variant = "dark",
}: {
  summary: BreachSummary;
  variant?: "dark" | "editorial";
}) {
  const isEditorial = variant === "editorial";

  return (
    <aside
      aria-labelledby="breach-summary-title"
      data-ai-summary="breach-summary"
      className={
        isEditorial
          ? "my-10 border-2 border-[#17231f] bg-[#fbf9ef] p-6 text-[#17231f] shadow-[6px_6px_0_#17231f] sm:p-8"
          : "mb-8 max-w-3xl rounded-2xl border border-accent/30 bg-surface p-6"
      }
    >
      <p
        className={
          isEditorial
            ? "font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#a34530]"
            : "font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent"
        }
      >
        Incident &amp; Root-Cause Overview
      </p>
      <h2
        id="breach-summary-title"
        className={
          isEditorial
            ? "mt-2 font-serif text-2xl font-bold tracking-tight text-[#17231f] sm:text-3xl"
            : "mt-1.5 text-lg font-semibold tracking-tight text-foreground"
        }
      >
        Breach &amp; Attack Summary
      </h2>
      <dl
        className={
          isEditorial
            ? "mt-5 grid gap-4 border-t border-[#17231f]/20 pt-5 font-sans text-[15px] leading-relaxed sm:grid-cols-2"
            : "mt-4 grid gap-3.5 border-t border-white/10 pt-4 text-sm leading-relaxed sm:grid-cols-2"
        }
      >
        <div className="sm:col-span-2">
          <dt
            className={
              isEditorial
                ? "text-xs font-extrabold uppercase tracking-[0.12em] text-[#17231f]"
                : "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            }
          >
            Incident
          </dt>
          <dd className={isEditorial ? "mt-1 font-semibold text-[#17231f]" : "mt-1 font-medium text-foreground"}>
            {summary.incident}
          </dd>
        </div>
        <div>
          <dt
            className={
              isEditorial
                ? "text-xs font-extrabold uppercase tracking-[0.12em] text-[#17231f]"
                : "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            }
          >
            What happened
          </dt>
          <dd className={isEditorial ? "mt-1 text-[#3e4a44]" : "mt-1 text-muted"}>
            {summary.whatHappened}
          </dd>
        </div>
        <div>
          <dt
            className={
              isEditorial
                ? "text-xs font-extrabold uppercase tracking-[0.12em] text-[#17231f]"
                : "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            }
          >
            Why it happened
          </dt>
          <dd className={isEditorial ? "mt-1 text-[#3e4a44]" : "mt-1 text-muted"}>
            {summary.whyItHappened}
          </dd>
        </div>
        {summary.affected && (
          <div>
            <dt
              className={
                isEditorial
                  ? "text-xs font-extrabold uppercase tracking-[0.12em] text-[#17231f]"
                  : "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
              }
            >
              Affected scope
            </dt>
            <dd className={isEditorial ? "mt-1 text-[#3e4a44]" : "mt-1 text-muted"}>
              {summary.affected}
            </dd>
          </div>
        )}
        {summary.dateOrWindow && (
          <div>
            <dt
              className={
                isEditorial
                  ? "text-xs font-extrabold uppercase tracking-[0.12em] text-[#17231f]"
                  : "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
              }
            >
              Timeline / window
            </dt>
            <dd className={isEditorial ? "mt-1 text-[#3e4a44]" : "mt-1 text-muted"}>
              {summary.dateOrWindow}
            </dd>
          </div>
        )}
      </dl>
    </aside>
  );
}
