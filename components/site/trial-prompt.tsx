import { TrialCtaButton } from "@/components/pricing/trial-cta";
import { TOOL_PRICING_PLANS, formatToolPrice, type Region } from "@/lib/plans";
import { cn } from "@/lib/utils";

const COPY = {
  phishlens: {
    title: "Do people send you suspicious messages to check?",
    body: "With PhishLens Team they report them to one shared inbox. You mark each one suspicious or legitimate, and everyone can see the answer.",
  },
  endpointradar: {
    title: "Need more PC checks, or look after several PCs?",
    body: "EndpointRadar Managed takes the limit off PC checks and keeps several PCs in one workspace (beta).",
  },
} as const;

/**
 * Offers a tool's 3-day free trial where someone has just used the free tool.
 * The price and what happens on day 3 are always beside the button.
 */
export function TrialPrompt({
  product,
  displayedRegion,
  className,
}: {
  product: keyof typeof COPY;
  /** Show one price when the page knows the visitor's region. Static pages show both. */
  displayedRegion?: Region;
  className?: string;
}) {
  const plan = TOOL_PRICING_PLANS[product];
  const inr = formatToolPrice(plan.inrPaise, "in");
  const usd = formatToolPrice(plan.usdCents, "intl");
  const price = displayedRegion ? (displayedRegion === "in" ? inr : usd) : `${inr} or ${usd}`;
  return (
    <aside
      aria-label={`${plan.productName} free trial`}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-2xl border border-accent/25 bg-accent/[0.05] p-5 sm:p-6",
        className,
      )}
    >
      <div className="max-w-xl">
        <p className="font-semibold text-foreground">{COPY[product].title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{COPY[product].body}</p>
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">
          Free for {plan.trialDays} days, then {price} a month. You add a payment method to start. Cancel before day {plan.trialDays} and you pay nothing.
        </p>
      </div>
      <TrialCtaButton targetId={product} displayedRegion={displayedRegion} className="min-h-11" />
    </aside>
  );
}
