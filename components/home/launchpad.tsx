"use client";

import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, CircleCheck, Globe2, LockKeyhole, MailCheck, ScanLine, ShieldCheck, X } from "lucide-react";
import { ScanForm } from "@/components/mypentest/scan-form";
import { BugMark } from "@/components/site/bug-mark";
import { SignalField } from "@/components/site/signal-field";
import { trackEvent } from "@/lib/analytics";
import type { ToolSample } from "@/lib/security-check-pages";

const modes = [
  { name: "Website", icon: Globe2, path: "/free-website-security-check", subject: "website", description: "Check your public website, get a security grade and see what to fix first." },
  { name: "SSL certificate", icon: LockKeyhole, path: "/ssl-certificate-checker", subject: "connection", description: "Review the certificate your visitors receive, its expiry date and trust chain." },
  { name: "Headers", icon: ScanLine, path: "/security-headers-checker", subject: "headers", description: "See which browser protections your site sends and which ones are missing." },
  { name: "Email security", icon: MailCheck, path: "/spf-dmarc-checker", subject: "email domain", description: "Check your domain’s public SPF and DMARC records for gaps in email protection." },
];

export function Launchpad({ samples }: { samples: Record<string, ToolSample> }) {
  const [selected, select] = useState(0);
  const [demo, showDemo] = useState(false);
  const active = modes[selected];
  const sample = samples[active.path];
  return (
    <section className="launchpad" aria-labelledby="scan-heading">
      <SignalField />
      <a className="flyer flyer-left" href="/benchmarks" aria-label="See which bugs MyPentest found">
        <BugMark /><span>Scanner benchmarks ↗</span>
      </a>
      <a className="flyer flyer-right" href="/mypentest/example-report" aria-label="Explore a sample report">
        <BugMark /><span>Sample report ↗</span>
      </a>
      <div className="launch-inner">
        <div className="scan-kicker"><ShieldCheck size={16} /> Free security check</div>
        <h1 id="scan-heading">How secure {active.subject === "headers" ? "are" : "is"} your <span key={active.subject}>{active.subject}?</span></h1>
        <p data-ai-summary="lead" className="launch-lead">{active.description}</p>
        <div className="scan-deck">
          <div role="group" className="scope-switch" aria-label="Check type">
            {modes.map(({ name, icon: Icon }, index) => (
              <button key={name} type="button" aria-pressed={index === selected} onClick={() => {
                select(index);
                trackEvent("check_type_select", { check: modes[index].path });
              }}>
                <Icon size={17} aria-hidden />{name}
              </button>
            ))}
          </div>
          <ScanForm mode="instant" destination={active.path} />
          <div className="launch-facts">
            <span><Check /> No account needed</span><span><Check /> No credit card</span>
            <button aria-expanded={demo} aria-controls="preview-check" onClick={() => {
              if (!demo) trackEvent("check_example_open", { check: active.path });
              showDemo(!demo);
            }}>{demo ? <>Close example <X /></> : <>Try an example <ArrowRight /></>}</button>
          </div>
          <div hidden={!demo} id="preview-check">
            {demo && sample && <div key={active.path} className="mini-report">
              <div><strong>{sample.grade}</strong><div><b>Example · {sample.domain}</b><p>{sample.summary}</p></div></div>
              {sample.findings.map((f,i) => (
                <details key={f.title} open={i === 0}><summary>{f.title}<span>{f.severity}</span></summary><p>{f.remediation}</p></details>
              ))}
              <a href={active.path}>See all checks and fixes <ArrowUpRight size={16} /></a>
            </div>}
          </div>
        </div>
        <a href="/my-sites" className="account-link" onClick={() => trackEvent("account_entry_click", { placement:"home" })}>
          <CircleCheck size={16} /> <span><b>Sign in free</b> to save reports and compare fixes</span><ArrowRight size={15}/>
        </a>
      </div>
    </section>
  );
}
