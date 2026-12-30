import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description: "Terms governing the BugSnaps website, authorized MyPentest scans, one-time purchases and subscriptions, and separately scoped security engagements.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" path="/terms" updated="December 24, 2026"
      summary="The rules for using the BugSnaps website and tools: which sites you may scan, how one-time purchases and subscriptions work, and how security work is agreed."
    >
      <section>
        <h2>Agreement</h2>
        <p className="mt-3">
          By using this website or MyPentest you agree to these terms. Expert-led security testing services are
          governed by a separate written engagement agreement, statement of work, and rules of engagement signed by
          both parties before any testing begins.
        </p>
      </section>
      <section>
        <h2>MyPentest: authorised targets only</h2>
        <p className="mt-3">
          You may use MyPentest only against systems you own or have written permission to test. Before any
          assessment, MyPentest requires you to prove control of the site, with a small file or a DNS record, and to confirm your
          authorisation. You are responsible for that authorisation. Testing systems without permission is illegal
          in most countries; we will suspend accounts used that way and may report abuse.
        </p>
      </section>
      <section>
        <h2>MyPentest: the service</h2>
        <p className="mt-3">
          MyPentest has a free plan and paid plans, with the prices, usage limits and inclusions shown on the pricing
          page. MyPentest Plus (2 full scans) and report unlocks are one-time purchases: you are charged once, nothing renews,
          and the scans stay on your account until you use them. MyPentest Monthly and Yearly are subscriptions billed through Razorpay (in ₹, India) or PayPal (in US$): after a
          3-day free trial each renews automatically every month or year at the price shown when you subscribed until you cancel,
          which you can do at any time from the Plans page. If a payment fails, the payment provider tries it again
          automatically. Cancellations and refunds follow our{" "}
          <a href="/refund-policy">refund and cancellation policy</a>. MyPentest runs non-destructive checks, but no
          automated tool finds every vulnerability; results are provided as-is and do not replace a manual penetration
          test. Run assessments against staging environments where you can.
        </p>
      </section>
      <section>
        <h2>EndpointRadar Managed and PhishLens Team</h2>
        <p className="mt-3">
          These are separate subscriptions with the prices and inclusions shown on the pricing page, billed through Razorpay
          (in ₹, India) or PayPal (in US$). After a 3-day free trial each renews automatically every month, or every year on
          a yearly plan, until you cancel. BugSnaps Pro and BugSnaps Agency cover several tools in one subscription. They have
          no free trial: the first payment is taken when you start. EndpointRadar Managed can also be bought as a one-time pass
          for a set number of days, which is charged once and never renews. If a subscription payment fails, the payment
          provider tries it again automatically, as described in our{" "}
          <a href="/refund-policy">refund and cancellation policy</a>. Free tools and free usage limits are described on each
          tool&apos;s page. Results are provided as-is: a check that finds nothing does not prove that a computer or a link
          is safe.
        </p>
      </section>
      <section>
        <h2>Services</h2>
        <p className="mt-3">
          BugSnaps provides offensive security services including penetration testing,
          vulnerability assessment, and remediation support. All testing is performed only
          against systems for which the client has provided documented authorization.
        </p>
      </section>
      <section>
        <h2>Confidentiality</h2>
        <p className="mt-3">
          Engagement findings, reports, and client data are confidential. We are happy to
          execute a mutual NDA before any scoping conversation.
        </p>
      </section>
      <section>
        <h2>Website content</h2>
        <p className="mt-3">
          Content on this site is provided for general information and does not constitute security advice for your
          specific situation. Example reports are clearly labelled and come from our own test applications.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p className="mt-3">
          Questions about these terms? Email{" "}
          <a href="mailto:aryan@bugsnaps.in" className="text-accent hover:underline">
            aryan@bugsnaps.in
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
