import Link from "@/components/site/content-link";
import { ChartNoAxesCombined, ShieldCheck, FileText, UserRound, CreditCard } from "lucide-react";
import { UNSEEN_FLAWS } from "@/lib/benchmark-results";

const CAUGHT = UNSEEN_FLAWS.filter(([, , caught]) => caught).length;

/** Five things anybody can check for themselves. No logos, no counts we can't show. */
const REASONS: { icon: typeof ShieldCheck; href: string; title: string; text: string }[] = [
  { icon: ChartNoAxesCombined, href: "/benchmarks", title: "Published benchmarks", text: `Our scanner caught ${CAUGHT} of ${UNSEEN_FLAWS.length} planted flaws. The rest are listed too.` },
  { icon: ShieldCheck, href: "/security-readiness", title: "Verified ownership", text: "MyPentest sends no test until you prove that the site is yours." },
  { icon: FileText, href: "/mypentest/example-report", title: "Sample report", text: "Read a full example before you make an account." },
  { icon: UserRound, href: "/about", title: "Direct support", text: "Aryan Walia, a CEH-certified tester, built BugSnaps and replies by email." },
  { icon: CreditCard, href: "/refund-policy", title: "Billing and refunds", text: "Razorpay or PayPal takes the payment. We never see your card." },
];

export function TrustRow() {
  return (
    <aside aria-label="Why you can trust BugSnaps" className="trust-row">
      <ul>
        {REASONS.map(({ icon: Icon, href, title, text }) => (
          <li key={href}>
            <Link href={href}>
              <Icon size={23} aria-hidden />
              <b>{title}</b>
              <span>{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
