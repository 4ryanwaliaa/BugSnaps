import { SUITE_PLANS, formatToolPrice, type SuitePlan } from "@/lib/plans";
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Refund and Cancellation Policy",
  description:
    "One-time purchases never renew. Subscriptions renew until you cancel. If a paid scan fails on our side, get a rescan or refund.",
  path: "/refund-policy",
});

/** "₹1,499 or US$29 a month, or …", from the prices the pricing page shows. */
function bothPrices(plan: SuitePlan): string {
  const year = [plan.yearlyInrPaise && formatToolPrice(plan.yearlyInrPaise, "in"), formatToolPrice(plan.yearlyUsdCents, "intl")].filter(Boolean).join(" or ");
  return `${formatToolPrice(plan.inrPaise, "in")} or ${formatToolPrice(plan.usdCents, "intl")} a month, or ${year} a year`;
}

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund and Cancellation Policy" path="/refund-policy" crumb="Refund Policy" updated="December 30, 2026"
      summary="One-time purchases never renew. Subscriptions renew until you cancel, and each tool's own plan starts with a 3-day free trial. If a paid scan fails on our side, you can get a rescan or a refund."
    >
      <section>
        <h2>The short version</h2>
        <p className="mt-3">
          Scan packs, report unlocks and passes are charged once and never renew. MyPentest Monthly and Yearly are subscriptions: after
          a 3-day free trial they are charged automatically every month or year until you cancel, and you can cancel at any time in one click. Cancel during the trial and you are never charged. If
          what you paid for doesn&apos;t work because of us, you get it again or you get your money back.
        </p>
      </section>
      <section>
        <h2>What you can buy</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong>MyPentest Plus</strong>: 2 full scans with every finding shown, for ₹499 through Razorpay (India) or
            US$4.99 through PayPal. You are charged once. The scans stay on your account until you use them, and nothing
            renews.
          </li>
          <li>
            <strong>Report unlock</strong>: ₹199 or US$1.99, charged once, to show the critical and high findings in one
            free report. Reports are deleted 24 hours after the scan finishes, so save a copy.
          </li>
          <li>
            <strong>MyPentest Monthly</strong>: ₹999 a month through Razorpay (India) or US$9.99 a month through PayPal
            (anywhere, India included), for 10 scans a month with every finding shown. It starts with a 3-day free trial (2 scans,
            one trial per account). On day 3 the first monthly charge is taken automatically, without asking again, and
            then on the same date every month. Razorpay may place a small refundable authorisation when you set up the
            mandate.
          </li>
          <li>
            <strong>MyPentest Yearly</strong>: ₹9,990 or US$99.90 a year, for the same 10 scans every month. It has the same
            3-day free trial. The first yearly charge is taken on day 3, and then on the same date every year.
          </li>
          <li>
            <strong>EndpointRadar Managed</strong>: ₹399 or US$3.99 a month, or ₹2,999 or US$29.99 a year.{" "}
            <strong>PhishLens Team</strong>: ₹99 or US$0.99 a month, or ₹990 or US$9.90 a year. Each is its own subscription with its own 3-day free
            trial, once per account. The first charge is taken automatically on day 3, then every month (or year) until
            you cancel.
          </li>
          <li>
            <strong>BugSnaps Pro and BugSnaps Agency</strong>: {bothPrices(SUITE_PLANS.pro)} for Pro, and {bothPrices(SUITE_PLANS.agency)} for
            Agency. One subscription opens every tool it lists. There is no free trial: the first payment is taken when you
            start, and then every month or year until you cancel.
          </li>
          <li>
            <strong>EndpointRadar one-time passes</strong>: 7 days for ₹149 or US$1.99, or 30 days for ₹399 or US$3.99.
            A pass is charged once when you buy it, opens straight away, ends by itself and never renews, so there is
            nothing to cancel. Days bought while you still have access are added to the end of it.
          </li>
          <li>
            <strong>Trials that began with 7 free days</strong>, under our earlier offer, keep all 7.
          </li>
          <li>
            <strong>Earlier purchases</strong>: the 10-scan Operator pack is no longer sold. Scans left from a pack you bought
            stay on your account until you use them.
          </li>
        </ul>
      </section>
      <section>
        <h2>Cancelling</h2>
        <p className="mt-3">
          Cancel from the Plans page in MyPentest at any time. Cancelling stops every future charge at Razorpay or
          PayPal straight away. If you cancel during the free trial, you are never charged and keep your trial scans
          until the trial ends. If you cancel after a payment, you keep your scans until the end of
          the month or year you paid for; that period is not refunded unless one of the cases below applies. You can also cancel
          the mandate from your UPI app or your PayPal account. Unused monthly scans don&apos;t carry over.
        </p>
        <p className="mt-3">
          Cancel EndpointRadar Managed on the EndpointRadar managed page, PhishLens Team on the PhishLens team page, and
          BugSnaps Pro or Agency on that plan&apos;s own page. The
          same rules apply: cancel during the trial and you are never charged; cancel after a payment and you keep access
          until the end of the period you paid for. A one-time pass is not refunded for unused days unless one of the
          cases below applies.
        </p>
      </section>
      <section>
        <h2>If a payment fails</h2>
        <p className="mt-3">
          If a subscription payment is declined, PayPal or Razorpay tries it again automatically over the following days.
          On a monthly PayPal plan it can also try the next month&apos;s payment before it pauses the subscription. The plan
          stays closed until a payment goes through, and a month you didn&apos;t pay for is never added to a later bill. Cancel
          at any time and the retries stop.
        </p>
      </section>
      <section>
        <h2>When you get a refund or your scan back</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong>A paid scan can&apos;t complete</strong> because of a fault on our side (the engine fails, stops or
            restarts mid-scan): we return the scan to your account, or refund it if you prefer.
          </li>
          <li>
            <strong>A report you paid to unlock is no longer available</strong> when the payment is confirmed:
            MyPentest adds one full scan to your account automatically. If you&apos;d rather have the money back, ask
            and we refund it.
          </li>
          <li>
            <strong>You were charged twice</strong> for the same purchase: we refund the duplicate in full.
          </li>
          <li>
            <strong>You were charged after cancelling</strong> (for example, a renewal that went through while a
            cancellation was being processed): we refund that charge in full.
          </li>
        </ul>
        <p className="mt-3">
          Ask within 7 days of the payment by writing to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with
          your payment or order ID. We reply within 2 business days. Approved refunds go back to the original payment
          method; your bank or PayPal usually shows them within 5 to 7 business days.
        </p>
      </section>
      <section>
        <h2>When a refund doesn&apos;t apply</h2>
        <p className="mt-3">
          A scan that completed is not refunded because of what it found or didn&apos;t find: no automated tool finds
          every vulnerability, and results depend on what your site exposes to the scan. Scans that couldn&apos;t
          reach your site because of its own settings (it blocked our requests, went offline, or the file or DNS record that
          proves it is yours was removed) are not a fault on our side, but write to us anyway and we&apos;ll look at what happened.
        </p>
      </section>
      <section>
        <h2>Manual penetration tests</h2>
        <p className="mt-3">
          Expert-led engagements are quoted in writing per scope. Their payment, cancellation and refund terms are in
          the engagement agreement you sign before testing starts.
        </p>
      </section>
    </LegalPage>
  );
}
