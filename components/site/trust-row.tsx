import Link from "@/components/site/content-link";
import { Bug, type BugKind } from "@/components/home/bugs";
import { UNSEEN_FLAWS } from "@/lib/benchmark-results";

const CAUGHT = UNSEEN_FLAWS.filter(([, , caught]) => caught).length;

/** Five things anybody can check for themselves. No logos, no counts we can't show. */
const REASONS: { bug: BugKind; color: string; href: string; title: string; text: string }[] = [
  { bug: "beetle", color: "#ffd02e", href: "/benchmarks", title: "We publish our misses", text: `Our scanner caught ${CAUGHT} of ${UNSEEN_FLAWS.length} planted flaws. The rest are listed too.` },
  { bug: "tick", color: "#5fd9a9", href: "/security-readiness", title: "Your site only", text: "MyPentest sends no test until you prove that the site is yours." },
  { bug: "ladybird", color: "#ff8a6b", href: "/mypentest/example-report", title: "See a report first", text: "Read a full example before you make an account." },
  { bug: "ant", color: "#86c5ff", href: "/about", title: "A real person answers", text: "Aryan Walia, a CEH-certified tester, built BugSnaps and replies by email." },
  { bug: "moth", color: "#ff9fc2", href: "/refund-policy", title: "Clear payments", text: "Razorpay or PayPal takes the payment. We never see your card." },
];

export function TrustRow() {
  return (
    <aside aria-label="Why you can trust BugSnaps" className="trust-row">
      <ul>
        {REASONS.map(({ bug, color, href, title, text }) => (
          <li key={href}>
            <Link href={href}>
              <Bug kind={bug} color={color} />
              <b>{title}</b>
              <span>{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
