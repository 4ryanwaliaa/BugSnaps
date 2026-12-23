"use client";

import { useState } from "react";
import Link from "@/components/site/content-link";
import { type Region, TOOL_TRIAL_NOTE, listToolPricing } from "@/lib/plans";
import { TrialCtaButton } from "./trial-cta";

/** Every tool's paid price at a glance, each with its own 3-day trial. No bundle. */
export function ToolPriceList({
  region: initialRegion = "intl",
  headingLevel = "h3",
}: {
  region?: Region;
  headingLevel?: "h2" | "h3";
}) {
  // The pages using this are cached for everyone, so their currency is a
  // default, not where the visitor is. The checkout works that out itself,
  // unless the visitor picks one here.
  const [chosen, setChosen] = useState<Region | null>(null);
  const region = chosen ?? initialRegion;
  const Heading = headingLevel;
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-surface p-6 sm:p-8">
      <div role="group" aria-label="Display currency" className="mb-5 flex gap-2">
        {(["intl", "in"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === region}
            onClick={() => setChosen(value)}
            className="cursor-pointer rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-300 aria-pressed:border-blue-400/50 aria-pressed:bg-blue-500/15 aria-pressed:text-blue-200"
          >
            {value === "intl" ? "USD · PayPal" : "INR · Razorpay"}
          </button>
        ))}
      </div>
      <ul className="divide-y divide-white/[0.06]">
        {listToolPricing(region).map((tool) => {
          const paid = tool.tiers.find((tier) => tier.cadence !== "free");
          return (
            <li
              key={tool.productId}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <Heading className="font-semibold tracking-tight">
                  <Link href={tool.productHref} className="hover:underline">
                    {tool.productName}
                  </Link>
                </Heading>
                <p className="mt-1 text-[13.5px] text-muted">
                  Free tier ·{" "}
                  {paid
                    ? `${paid.name} ${paid.formattedPrice}/month${paid.formattedYearly ? ` or ${paid.formattedYearly}` : ""}`
                    : ""}
                  {tool.soldHere
                    ? ` after a ${tool.trialDays}-day free trial`
                    : " · sold separately on myosintapp.com"}
                  {tool.formattedPasses ? ` · or pay once: ${tool.formattedPasses}` : ""}
                </p>
              </div>
              <TrialCtaButton
                targetId={tool.productId}
                region={chosen ?? undefined}
                displayedRegion={region}
                variant={tool.isFlagship ? "primary" : "secondary"}
              />
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-[12.5px] leading-relaxed text-muted-2">
        {TOOL_TRIAL_NOTE} Prices shown in {region === "in" ? "₹ (India, Razorpay)" : "US$ (PayPal)"}.
      </p>
    </div>
  );
}
