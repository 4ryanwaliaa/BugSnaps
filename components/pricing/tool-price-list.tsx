import Link from "@/components/site/content-link";
import { type Region, TOOL_TRIAL_NOTE, listToolPricing } from "@/lib/plans";
import { TrialCtaButton } from "./trial-cta";

/** Every tool's paid price at a glance, each with its own 7-day trial. No bundle. */
export function ToolPriceList({ region = "intl", headingLevel = "h3" }: { region?: Region; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-surface p-6 sm:p-8">
      <ul className="divide-y divide-white/[0.06]">
        {listToolPricing(region).map((tool) => {
          const paid = tool.tiers.find((tier) => tier.cadence !== "free");
          return (
            <li key={tool.productId} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <Heading className="font-semibold tracking-tight">
                  <Link href={tool.productHref} className="hover:underline">{tool.productName}</Link>
                </Heading>
                <p className="mt-1 text-[13.5px] text-muted">
                  Free tier · {paid ? `${paid.name} ${paid.formattedPrice}/month${paid.formattedYearly ? ` or ${paid.formattedYearly}` : ""}` : ""}
                  {tool.soldHere ? ` after a ${tool.trialDays}-day free trial` : " · sold separately on myosintapp.com"}
                </p>
              </div>
              <TrialCtaButton targetId={tool.productId} variant={tool.isFlagship ? "primary" : "secondary"} />
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-[12.5px] leading-relaxed text-muted-2">{TOOL_TRIAL_NOTE} Prices shown in {region === "in" ? "₹ (India, Razorpay)" : "US$ (PayPal)"}.</p>
    </div>
  );
}
