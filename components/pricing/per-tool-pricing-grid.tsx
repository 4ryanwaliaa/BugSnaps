import Link from "@/components/site/content-link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { type Region, type ToolProductId, listToolPricing } from "@/lib/plans";
import { needsFullPageLoad } from "@/lib/document-routes";
import { cn } from "@/lib/utils";
import { TrialCtaButton } from "./trial-cta";

const isFullPageNavHref = (href: string) => /^https?:\/\//.test(href) || needsFullPageLoad(href);

export function PerToolPricingGrid({
  region = "intl",
  allowRegionToggle = false,
  highlightTool = "mypentest",
  headingLevel = "h3",
  className,
}: {
  region?: Region;
  allowRegionToggle?: boolean;
  highlightTool?: ToolProductId;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const tools = listToolPricing(region);
  const HeadingTag = headingLevel;

  return (
    <div className={className}>
      {allowRegionToggle && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Showing prices in {region === "in" ? "Indian Rupees (₹ INR)" : "US Dollars (US$ USD)"}.
          </p>
          <form method="get" action="/pricing#per-tool-title" aria-label="Display currency" className="inline-flex rounded-full border border-white/10 bg-surface p-0.5 text-xs">
            <button
              type="submit"
              name="region"
              value="in"
              aria-pressed={region === "in"}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                region === "in" ? "bg-primary text-white" : "text-muted hover:text-foreground",
              )}
            >
              ₹ INR
            </button>
            <button
              type="submit"
              name="region"
              value="intl"
              aria-pressed={region === "intl"}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                region === "intl" ? "bg-primary text-white" : "text-muted hover:text-foreground",
              )}
            >
              US$ USD
            </button>
          </form>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {tools.map((tool) => {
          const isHighlighted = tool.productId === highlightTool;
          const freeTier = tool.tiers.find((t) => t.cadence === "free");
          const paidTiers = tool.tiers.filter((t) => t.cadence !== "free");
          return (
            <article
              key={tool.productId}
              className={cn(
                "flex flex-col rounded-2xl border p-6 transition-colors",
                isHighlighted
                  ? "border-accent/45 bg-accent/[0.05]"
                  : "border-white/[0.08] bg-surface",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-2">
                      {tool.category}
                    </span>
                    {tool.isFlagship && (
                      <span className="rounded-full border border-coral/35 bg-coral/10 px-2.5 py-0.5 font-mono text-[11px] text-coral">
                        Flagship · Main tool
                      </span>
                    )}
                  </div>
                  <HeadingTag className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                    {tool.productName}
                  </HeadingTag>
                </div>
                {tool.soldHere ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-success/35 bg-success/10 px-2.5 py-1 font-mono text-[11px] text-success">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {tool.trialDays}-day free trial
                  </span>
                ) : (
                  <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-muted-2">Separate product</span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">{tool.tagline}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {freeTier && (
                  <div className="rounded-xl border border-white/[0.08] bg-background/60 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted">{freeTier.name}</span>
                      <span className="font-mono text-xs text-muted-2">{freeTier.cadenceLabel}</span>
                    </div>
                    <p className="mt-1.5 text-xl font-semibold text-foreground">{freeTier.formattedPrice}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{freeTier.trialScope}</p>
                    <Link
                      href={freeTier.ctaHref}
                      className="group mt-2 inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                    >
                      {freeTier.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                    </Link>
                  </div>
                )}

                <div className="rounded-xl border border-accent/30 bg-accent/[0.06] p-4">
                  {paidTiers.length > 1 ? (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-accent">Paid plans</span>
                        <span className="font-mono text-xs text-muted-2">{tool.cadenceLabel}</span>
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {paidTiers.map((tier) => (
                          <div key={tier.id} className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">{tier.name}</span>
                            <span className="text-base font-semibold text-foreground">
                              {tier.formattedPrice}
                              <span className="ml-1 text-xs font-normal text-muted">({tier.cadenceLabel})</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    paidTiers[0] && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-accent">{paidTiers[0].name}</span>
                          <span className="font-mono text-xs text-muted-2">{paidTiers[0].cadenceLabel}</span>
                        </div>
                        <p className="mt-1.5 text-xl font-semibold text-foreground">
                          {paidTiers[0].formattedPrice}
                          <span className="text-xs font-normal text-muted">
                            {paidTiers[0].cadence === "monthly" ? " / month" : ` · ${paidTiers[0].cadenceLabel}`}
                          </span>
                        </p>
                        {paidTiers[0].formattedYearly && (
                          <p className="mt-0.5 text-sm text-muted">or {paidTiers[0].formattedYearly}</p>
                        )}
                        <p className="mt-1 text-xs leading-relaxed text-muted">{paidTiers[0].trialScope}</p>
                      </>
                    )
                  )}
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white/[0.06] bg-background/40 p-3.5">
                <p className="text-xs font-semibold text-foreground">{tool.trialHeadline}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{tool.trialSummary}</p>
                {tool.formattedPasses && (
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    <strong className="font-semibold text-foreground">Or pay once, no renewal:</strong> {tool.formattedPasses}.
                  </p>
                )}
              </div>

              <ul className="mt-4 flex-1 space-y-2">
                {tool.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-sm text-muted">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-5">
                <TrialCtaButton
                  targetId={tool.productId}
                  region={region}
                  variant={isHighlighted ? "primary" : "secondary"}
                  className="flex-1 sm:flex-initial"
                />
                <Link
                  href={tool.productHref}
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm font-medium text-foreground transition-colors hover:border-white/20"
                >
                  <span>Explore {tool.productName}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {tool.workspaceHref !== tool.productHref &&
                  (isFullPageNavHref(tool.workspaceHref) ? (
                    <a
                      href={tool.workspaceHref}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Open workspace
                    </a>
                  ) : (
                    <Link
                      href={tool.workspaceHref}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Open workspace
                    </Link>
                  ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
