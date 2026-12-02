"use client";

import { useState } from "react";
import Link from "@/components/site/content-link";
import { ArrowRight, Check, Layers } from "lucide-react";
import { type Region, getAllToolsBundle } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { TrialCtaButton } from "./free-trial-flow";

export function AllToolsBundleCard({
  region = "intl",
  allowRegionToggle = false,
  headingLevel = "h3",
  className,
}: {
  region?: Region;
  allowRegionToggle?: boolean;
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
  const bundle = getAllToolsBundle(activeRegion);
  const HeadingTag = headingLevel;

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/[0.10] via-surface to-coral/[0.06] p-6 sm:p-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 font-mono text-[11px] font-medium text-accent">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              All-Tools Bundle
            </span>
            <span className="rounded-full border border-success/35 bg-success/10 px-3 py-1 font-mono text-[11px] font-medium text-success">
              Save {bundle.formattedSavings} ({bundle.savingsPercent}% off)
            </span>
            <span className="rounded-full border border-coral/35 bg-coral/10 px-3 py-1 font-mono text-[11px] font-medium text-coral">
              {bundle.trialDays}-day free trial
            </span>
          </div>
          <HeadingTag className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {bundle.name}
          </HeadingTag>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{bundle.tagline}</p>
        </div>

        <div className="flex flex-col items-start sm:items-end">
          {allowRegionToggle && (
            <div className="mb-3 inline-flex rounded-full border border-white/10 bg-background/70 p-0.5 text-xs">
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
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {bundle.formattedPrice}
            </span>
            <span className="text-sm text-muted">/ {bundle.cadence}</span>
            <span className="text-sm text-muted-2 line-through">{bundle.formattedIndividualTotal}</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Individual tools total {bundle.formattedIndividualTotal} — bundle saves {bundle.formattedSavings} every month
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {bundle.includedTools.map((tool) => (
          <Link
            key={tool.productId}
            href={tool.productHref}
            className="group rounded-xl border border-white/[0.08] bg-background/60 p-4 transition-colors hover:border-accent/45"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-foreground group-hover:text-accent">{tool.productName}</span>
              {tool.isFlagship && (
                <span className="rounded-full border border-coral/35 bg-coral/10 px-2 py-0.5 font-mono text-[10px] text-coral">
                  Flagship
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted">{tool.category}</p>
            <p className="mt-2 font-mono text-xs text-muted-2">
              Standalone {tool.formattedIndividualPrice} · {tool.cadenceLabel}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 border-t border-white/[0.08] pt-6 lg:grid-cols-[1.4fr_auto] lg:items-center">
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {bundle.features.map((feature) => (
            <li key={feature} className="flex gap-2.5 text-sm text-muted">
              <Check className="mt-0.5 h-4 w-4 flex-none text-success" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <TrialCtaButton
            targetId="all-tools-bundle"
            region={activeRegion}
            label="Start 7-day all-tools trial"
          />
          <Link
            href="/pricing#per-tool-title"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-foreground transition-colors hover:border-white/25"
          >
            <span>Compare per-tool</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-2">{bundle.localPreviewNote}</p>
    </article>
  );
}
