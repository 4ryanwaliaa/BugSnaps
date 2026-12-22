import { ArrowRight } from "lucide-react";
import { TOOL_PRICING_PLANS, type Region, type ToolProductId } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Starts a tool's real 7-day free trial: a link to the page where the
 * customer approves the Razorpay mandate or PayPal subscription. MyRecon is
 * sold on its own site, so its button goes there instead.
 */
export function TrialCtaButton({
  targetId,
  region,
  displayedRegion,
  label,
  variant = "primary",
  className,
}: {
  targetId: ToolProductId;
  /** The checkout this visitor chose or was located in. It overrides where they are, so never pass a page's default. */
  region?: Region;
  /** The currency shown next to the button, when it is only the page's default. For counting clicks. */
  displayedRegion?: Region;
  label?: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const tool = TOOL_PRICING_PLANS[targetId];
  const external = /^https?:\/\//.test(tool.checkoutHref);
  return (
    <a
      href={region && !external ? tool.checkoutHref + "?region=" + region : tool.checkoutHref}
      data-display-region={region ?? displayedRegion}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-medium transition-colors",
        variant === "primary"
          ? "bg-primary text-white hover:bg-accent"
          : "border border-white/15 bg-white/[0.04] text-foreground hover:border-white/25",
        className,
      )}
    >
      <span>{label ?? (tool.soldHere ? `Start ${tool.trialDays}-day free trial` : `See ${tool.productName} plans`)}</span>
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}
