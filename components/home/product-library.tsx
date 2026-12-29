"use client";

import { useState } from "react";
import { ArrowUpRight, Wifi } from "lucide-react";
import { Bug, type BugKind } from "@/components/home/bugs";
import Link from "@/components/site/content-link";
import { MYOSINT_ANDROID_PAGE } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";

export const catalog: { id: string; name: string; bug: BugKind; bugColor: string; color: string; tag: string; path: string; copy: string }[] = [
  {
    id: "mypentest",
    name: "MyPentest",
    bug: "beetle",
    bugColor: "#ff8a6b",
    color: "#ffd02e",
    tag: "Web & API",
    path: "/mypentest",
    copy: "Test a website you own and get prioritized fixes with evidence from each check.",
  },
  {
    id: "endpointradar",
    name: "EndpointRadar",
    bug: "tick",
    bugColor: "#fff",
    color: "#5fd9a9",
    tag: "Devices",
    path: "/endpointradar",
    copy: "Review Windows EDR reports, check Defender settings and compare devices on your Wi-Fi.",
  },
  {
    id: "phishlens",
    name: "PhishLens",
    bug: "spider",
    bugColor: "#ffd02e",
    color: "#b7a2ff",
    tag: "Links & email",
    path: "/phishing-detector",
    copy: "Check a suspicious link for phishing signs in your browser before you open it.",
  },
  {
    id: "myosint",
    name: "MyOSINT",
    bug: "moth",
    bugColor: "#ffd02e",
    color: "#ff8a6b",
    tag: "Identity",
    path: "/myrecon",
    copy: "Review your public footprint on the web, from username matches to breach exposure.",
  },
  {
    id: "myrecon",
    name: "MyRecon",
    bug: "ant",
    bugColor: "#fff",
    color: "#86c5ff",
    tag: "Identity",
    path: MYOSINT_ANDROID_PAGE,
    copy: "Take public profile research to Android. Check each lead against the original source.",
  },
  {
    id: "breach",
    name: "Email Breach Check",
    bug: "ladybird",
    bugColor: "#fff",
    color: "#ff9fc2",
    tag: "Links & email",
    path: "/email-breach-check",
    copy: "Look up an email address in known breaches and see which account details may be exposed.",
  },
];
const filters = ["All products", "Web & API", "Devices", "Links & email", "Identity"];

export function ProductLibrary() {
  const [filter, setFilter] = useState(filters[0]);
  return (
    <section id="products" aria-labelledby="suite-heading" className="own-look suite-library">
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
        <div className="suite-cards" data-filtered={filter === filters[0] ? undefined : ""}>
          {catalog
            .filter((p) => filter === filters[0] || p.tag === filter)
            .map(({ id, name, bug, bugColor, color, tag, path, copy }) => (
              <Link
                key={id}
                className="suite-card"
                style={{ "--tone": color } as React.CSSProperties}
                href={path}
                onClick={() => trackEvent("navigation_product_click", { product: id, placement: "home" })}
              >
                <span className="suite-tag">{tag}</span>
                <ArrowUpRight className="go" size={22} aria-hidden="true" />
                <Bug kind={bug} color={bugColor} className="specimen" />
                <h3>{name}</h3>
                <p>{copy}</p>
              </Link>
            ))}
        {filter === filters[0] && <div className="suite-row suite-callout">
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
        </div>}
        </div>
        <Link href="/products" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-blue-300">
          Compare products and watch demos <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
