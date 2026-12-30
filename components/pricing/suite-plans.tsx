import { Check } from "lucide-react";
import { SUITE_PLANS, formatToolPrice, suiteSaving, type Region } from "@/lib/plans";

/** BugSnaps Pro and Agency on the pricing page. A saving is shown only when there is one. */
export function SuitePlans({ region }: { region: Region }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
      {Object.values(SUITE_PLANS).map((plan) => {
        const yearly = region === "in" ? plan.yearlyInrPaise : plan.yearlyUsdCents;
        const saving = plan.id === "pro" ? suiteSaving(region) : 0;
        return (
          <article key={plan.id} className="flex flex-col rounded-2xl border border-white/[0.08] bg-surface p-6">
            <h3 className="text-2xl font-semibold tracking-tight">{plan.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{plan.lead}</p>
            <p className="mt-5 text-3xl font-semibold">
              {formatToolPrice(region === "in" ? plan.inrPaise : plan.usdCents, region)}
              <span className="text-sm font-normal text-muted"> / month</span>
            </p>
            <p className="mt-1 text-sm text-muted">
              {yearly
                ? `or ${formatToolPrice(yearly, region)} / year`
                : `or ${formatToolPrice(plan.yearlyUsdCents, "intl")} / year, in US$ through PayPal`}
            </p>
            {saving > 0 && <p className="mt-1 text-sm font-medium text-success">{formatToolPrice(saving, region)} a month less than buying each tool</p>}
            <ul className="mt-5 flex-1 space-y-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2.5 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden="true" /><span>{feature}</span></li>
              ))}
            </ul>
            <a href={`${plan.href}?region=${region}`} rel="nofollow" className="site-button site-button-primary mt-6 min-h-11 px-5">Get {plan.name}</a>
          </article>
        );
      })}
    </div>
  );
}
