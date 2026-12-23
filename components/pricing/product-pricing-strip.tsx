"use client";

import { useState } from "react";
import Link from "@/components/site/content-link";
import { ArrowRight, Check } from "lucide-react";
import {
  type Region,
  TOOL_TRIAL_NOTE,
  type ToolProductId,
  getProductPricing,
} from "@/lib/plans";
import { needsFullPageLoad } from "@/lib/document-routes";
import { cn } from "@/lib/utils";
import { TrialCtaButton } from "./trial-cta";

const isFullPageNavHref = (href: string) => /^https?:\/\//.test(href) || needsFullPageLoad(href);

export function ProductPricingStrip({
  productId,
  region = "intl",
  allowRegionToggle = true,
  headingLevel = "h2",
  className,
}: {
  productId: ToolProductId;
  region?: Region;
  allowRegionToggle?: boolean;
  /** Ignored: there is no bundle. Kept so existing callers still compile. */
  includeBundleLink?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const [overrideRegion, setOverrideRegion] = useState<Region | null>(null);
  const [prevPropRegion, setPrevPropRegion] = useState(region);
  if (region !== prevPropRegion) {
    setPrevPropRegion(region);
    setOverrideRegion(null);
  }
  const activeRegion = overrideRegion ?? region;
  // Only a currency the visitor picked goes along to the checkout; otherwise it
  // works out where they are. Cached pages show US$ to everyone.
  const regionQuery = overrideRegion ? `?region=${overrideRegion}` : "";
  const tool = getProductPricing(productId, activeRegion);
  const HeadingTag = headingLevel;

  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-surface p-6 sm:p-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-coral">
              {tool.category}
            </span>
            {tool.isFlagship && (
              <span className="rounded-full border border-coral/35 bg-coral/10 px-2.5 py-0.5 font-mono text-[11px] text-coral">
                Flagship tool
              </span>
            )}
            {tool.soldHere && (
              <span className="rounded-full border border-success/35 bg-success/10 px-2.5 py-0.5 font-mono text-[11px] text-success">
                {tool.trialDays}-day free trial
              </span>
            )}
          </div>
          <HeadingTag className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {tool.productName} pricing{tool.soldHere ? <> &amp; {tool.trialDays}-day free trial</> : null}
          </HeadingTag>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{tool.tagline}</p>
        </div>

        {allowRegionToggle && (
          <div className="inline-flex rounded-full border border-white/10 bg-background p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setOverrideRegion("in")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                activeRegion === "in" ? "bg-primary text-white" : "text-muted hover:text-foreground",
              )}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setOverrideRegion("intl")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                activeRegion === "intl" ? "bg-primary text-white" : "text-muted hover:text-foreground",
              )}
            >
              US$ USD
            </button>
          </div>
        )}
      </div>

      <div
        className={cn(
          "mt-6 grid gap-4",
          tool.tiers.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2",
        )}
      >
        {tool.tiers.map((tier) => (
          <div
            key={tier.id}
            className={cn(
              "flex flex-col rounded-xl border p-5",
              tier.highlight
                ? "border-accent/45 bg-accent/[0.06]"
                : "border-white/[0.08] bg-background/60",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-foreground">{tier.name}</span>
              {tier.badge && (
                <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] text-accent">
                  {tier.badge}
                </span>
              )}
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              {tier.formattedPrice}
              {tier.cadence === "monthly" && (
                <span className="text-sm font-normal text-muted"> / month</span>
              )}
            </p>
            {tier.formattedYearly && (
              <p className="mt-0.5 text-sm text-muted">or {tier.formattedYearly}</p>
            )}
            <p className="mt-1 font-mono text-xs text-muted-2">{tier.cadenceLabel}</p>
            <ul className="mt-4 flex-1 space-y-2">
              {tier.features.map((feature) => (
                <li key={feature} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <Check className="mt-0.5 h-3.5 w-3.5 flex-none text-accent" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-3">
              {isFullPageNavHref(tier.ctaHref) ? (
                <a
                  data-display-region={activeRegion}
                  href={tier.cadence !== "free" && tool.soldHere ? tier.ctaHref + regionQuery : tier.ctaHref}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-foreground transition-colors hover:border-white/25"
                >
                  {tier.ctaLabel}
                </a>
              ) : (
                <Link
                  href={tier.cadence !== "free" && tool.soldHere ? tier.ctaHref + regionQuery : tier.ctaHref}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-foreground transition-colors hover:border-white/25"
                >
                  {tier.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <TrialCtaButton targetId={productId} region={overrideRegion ?? undefined} displayedRegion={activeRegion} />
          <Link
            href={"/pricing" + regionQuery}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-foreground transition-colors hover:border-white/25"
          >
            <span>Full pricing page</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

      </div>
      {tool.formattedPasses && (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          <strong className="font-semibold text-foreground">Need it once?</strong> Pay once for {tool.formattedPasses}. It ends by itself and never renews.
        </p>
      )}
      {tool.soldHere && <p className="mt-4 text-[12.5px] leading-relaxed text-muted-2">{TOOL_TRIAL_NOTE}</p>}
    </div>
  );
}
