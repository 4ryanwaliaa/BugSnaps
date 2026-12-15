"use client";

import { useState } from "react";
import { ArrowUpRight, Fingerprint, Link2, Radar, ScanLine, Smartphone, MailCheck, Wifi } from "lucide-react";
import Link from "@/components/site/content-link";
import { MYOSINT_ANDROID_PAGE } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";

export const catalog = [
  {
    id: "mypentest",
    name: "MyPentest",
    icon: ScanLine,
    color: "#679dff",
    tag: "Web & API",
    path: "/mypentest",
    copy: "Test a website you own and get prioritized fixes with evidence from each check.",
  },
  {
    id: "endpointradar",
    name: "EndpointRadar",
    icon: Radar,
    color: "#45dfc3",
    tag: "Devices",
    path: "/endpointradar",
    copy: "Review Windows EDR reports, check Defender settings and compare devices on your Wi-Fi.",
  },
  {
    id: "phishlens",
    name: "PhishLens",
    icon: Link2,
    color: "#bd96ff",
    tag: "Links & email",
    path: "/phishing-detector",
    copy: "Check a suspicious link for phishing signs in your browser before you open it.",
  },
  {
    id: "myosint",
    name: "MyOSINT",
    icon: Fingerprint,
    color: "#ffb171",
    tag: "Identity",
    path: "/myrecon",
    copy: "Review your public footprint on the web, from username matches to breach exposure.",
  },
  {
    id: "myrecon",
    name: "MyRecon",
    icon: Smartphone,
    color: "#61d1ff",
    tag: "Identity",
    path: MYOSINT_ANDROID_PAGE,
    copy: "Take public profile research to Android. Check each lead against the original source.",
  },
  {
    id: "breach",
    name: "Email Breach Check",
    icon: MailCheck,
    color: "#fb94b5",
    tag: "Links & email",
    path: "/email-breach-check",
    copy: "Look up an email address in known breaches and see which account details may be exposed.",
  },
];
const filters = ["All products", "Web & API", "Devices", "Links & email", "Identity"];

export function ProductLibrary() {
  const [filter, setFilter] = useState(filters[0]);
  return (
    <section id="products" aria-labelledby="suite-heading" className="suite-library">
      <div className="suite-width">
        <div className="suite-row">
          <h2 id="suite-heading">Our products</h2>
          <div className="suite-filters" role="group" aria-label="Filter products">
            {filters.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === filters[0] ? (
                  <>
                    <span className="sm:hidden">All</span>
                    <span className="hidden sm:inline">All products</span>
                  </>
                ) : (
                  f
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="suite-cards">
          {catalog
            .filter((p) => filter === filters[0] || p.tag === filter)
            .map(({ id, name, icon: Icon, color, tag, path, copy }) => (
              <Link
                key={id}
                className="suite-card"
                style={{ "--tone": color } as React.CSSProperties}
                href={path}
                onClick={() => trackEvent("navigation_product_click", { product: id, placement: "home" })}
              >
                <div className="suite-card-top">
                  <span>
                    <Icon size={25} />
                  </span>
                  <span>{tag}</span>
                  <ArrowUpRight size={19} />
                </div>
                <h3>{name}</h3>
                <p>{copy}</p>
              </Link>
            ))}
        </div>
        <div className="suite-row suite-callout">
          <div>
            <Wifi aria-hidden="true" size={27} />
            <div>
              <h3>Who’s on my Wi-Fi?</h3>
              <p>Compare two router lists on your PC. Free, with no sign-in.</p>
            </div>
          </div>
          <Link href="/wifi-device-checker">
            Check Wi-Fi devices <ArrowUpRight size={17} />
          </Link>
        </div>
        <Link href="/products" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-blue-300">
          Compare products and watch demos <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
