"use client";

import { useEffect, useState } from "react";
import { formatToolPrice, getProductPricing } from "@/lib/plans";
import { TrialCtaButton } from "@/components/pricing";

const choices = [
  { id: "mypentest", use: "You need recurring web tests with every severity shown." },
  { id: "phishlens", use: "Several people review reported links in a shared inbox." },
  { id: "endpointradar", use: "Your team reviews enrolled computers in a managed workspace." },
] as const;

export function Planner() {
  // Native checkboxes can otherwise change before React can update the quote.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [selected, setSelected] = useState<string[]>([]);
  const tools = choices.map(({ id, use }) => ({ ...getProductPricing(id, "intl"), use }));
  const chosen = tools.filter((t) => selected.includes(t.productId));
  return (
    <div
      id="estimate"
      className="mt-9 grid gap-6 rounded-2xl border border-blue-200/15 bg-[#0c1421] p-5 sm:p-8 lg:grid-cols-[1.3fr_1fr]"
    >
      <fieldset disabled={!ready} aria-busy={!ready}>
        <legend className="mb-3 text-lg font-semibold">Which paid features would you use?</legend>
        <noscript>Enable JavaScript to calculate a total, or <a href="/pricing?region=intl">view the USD plans</a>.</noscript>
        {tools.map((t) => (
          <label key={t.productId} className="flex cursor-pointer items-start gap-3 border-t border-white/10 py-4 has-disabled:cursor-wait">
            <input
              type="checkbox"
              checked={selected.includes(t.productId)}
              onChange={(e) =>
                setSelected(
                  e.target.checked ? [...selected, t.productId] : selected.filter((id) => id !== t.productId),
                )
              }
              className="mt-1 size-5 shrink-0 accent-blue-500"
            />
            <span className="grow">
              <strong className="block text-sm">{t.tiers.find((tier) => tier.cadence === "monthly")?.name}</strong>
              <span className="mt-1 block text-sm leading-relaxed text-slate-400">{t.use}</span>
            </span>
            <span className="font-mono text-sm text-blue-200">{t.formattedPrice}</span>
          </label>
        ))}
      </fieldset>
      <div className="rounded-xl border border-blue-400/20 bg-blue-500/5 p-5">
        <p className="text-sm text-blue-200">Monthly estimate after trials</p>
        <p aria-live="polite" className="mt-2 text-4xl font-semibold tracking-tight">
          {formatToolPrice(
            chosen.reduce((sum, t) => sum + t.amount, 0),
            "intl",
            { freeLabel: "US$0.00" },
          )}
        </p>
        <p className="my-4 text-sm leading-relaxed text-slate-300">
          Each selection is a separate monthly subscription. A 3-day trial requires approval and renews
          automatically unless canceled. Check final terms at PayPal.
        </p>
        <div className="flex flex-col items-start gap-2">
          {chosen.length === 0 ? (
            <a href="#free-checklist" className="suite-btn primary">
              Use the free checklist
            </a>
          ) : (
            chosen.map((t) => (
              <TrialCtaButton
                key={t.productId}
                targetId={t.productId}
                label={"Review " + t.productName}
                displayedRegion="intl"
                variant="secondary"
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
