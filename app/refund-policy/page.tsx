import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { Breadcrumbs } from "@/components/site/page-parts";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Refund and Cancellation Policy",
  description:
    "One-time purchases never renew. Subscriptions renew after a 3-day free trial until you cancel. If a paid scan fails on our side, get a rescan or refund.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund and Cancellation Policy" updated="December 24, 2026"
      summary="One-time purchases never renew. Subscriptions renew after a 3-day free trial until you cancel. If a paid scan fails on our side, you can get a rescan or a refund."
    >
      <Breadcrumbs items={[{ name: "Refund Policy", path: "/refund-policy" }]} />
      <section>
        <h2>The short version</h2>
        <p className="mt-3">
          Scan packs, report unlocks and passes are charged once and never renew. MyPentest Monthly is a subscription: after
          a 3-day free trial it is charged automatically every month until you cancel, and you can cancel at any time in one click. Cancel during the trial and you are never charged. If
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
            <strong>EndpointRadar Managed</strong>: ₹399 or US$3.99 a month, or ₹2,999 or US$29.99 a year.{" "}
            <strong>PhishLens Team</strong>: ₹99 or US$0.99 a month. Each is its own subscription with its own 3-day free
            trial, once per account. The first charge is taken automatically on day 3, then every month (or year) until
            you cancel.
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
          until the trial ends. If you cancel after a monthly payment, you keep that month&apos;s scans until the end of
          the month you paid for; that month is not refunded unless one of the cases below applies. You can also cancel
          the mandate from your UPI app or your PayPal account. Unused monthly scans don&apos;t carry over.
        </p>
        <p className="mt-3">
          Cancel EndpointRadar Managed on the EndpointRadar managed page and PhishLens Team on the PhishLens team page. The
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
