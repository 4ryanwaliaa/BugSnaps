import { SUBSCRIPTION, formatToolPrice, type Region } from "@/lib/plans";
import { routes } from "@/lib/mypentest";
import { ArrowRight } from "lucide-react";
import { Bug } from "@/components/home/bugs";

/** What the free trial costs and when, before anyone clicks. Same terms as the checkout. */
export function TrialSteps({ region }: { region: Region }) {
  const price = formatToolPrice(region === "in" ? SUBSCRIPTION.inr : SUBSCRIPTION.usdCents, region);
  const nothing = region === "in" ? "₹0" : "US$0";
  const steps = [
    { when: "Today", cost: nothing, text: `You approve ${region === "in" ? "UPI Autopay or a card with Razorpay" : "the plan with PayPal"} and get ${SUBSCRIPTION.trialScans} scans with every finding shown, up to 200 URLs each.` },
    { when: `Before day ${SUBSCRIPTION.trialDays}`, cost: nothing, text: "Not for you? Press Cancel trial on the Plans page. Nothing is charged." },
    { when: `Day ${SUBSCRIPTION.trialDays}`, cost: price, text: `The first month is charged and you get ${SUBSCRIPTION.scansPerMonth} scans. The Plans page shows the exact date.` },
    { when: "Every month", cost: price, text: "It renews until you cancel. Cancel later and you keep the month you paid for." },
  ];
  return (
    <section aria-labelledby="trial-steps-title" className="trial-steps">
      <div className="trial-steps-head">
        <div>
          <h3 id="trial-steps-title">What happens in the free trial</h3>
          <p>MyPentest Monthly, with every finding shown. One trial per account.</p>
        </div>
        <a href={`${routes.billing}?region=${region}`}>
          Start 3-day free trial <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
      <ol>
        {steps.map((step) => (
          <li key={step.when}>
            <span>{step.when}</span>
            <strong>{step.cost}</strong>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <Bug kind="ladybird" color="#ff8a6b" className="trial-steps-bug" />
    </section>
  );
}
