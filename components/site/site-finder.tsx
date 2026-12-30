"use client";

import { ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "./content-link";

const destinations = [
  ["Free website security check", "/free-website-security-check", "Tools"],
  ["PhishLens · check a suspicious link", "/phishing-detector", "Tools"],
  ["Email breach check", "/email-breach-check", "Tools"],
  ["SSL certificate checker", "/ssl-certificate-checker", "Tools"],
  ["Security headers checker", "/security-headers-checker", "Tools"],
  ["SPF and DMARC checker", "/spf-dmarc-checker", "Tools"],
  ["EndpointRadar · Windows PC check", "/endpointradar/scan", "Tools"],
  ["Wi-Fi device checker", "/wifi-device-checker", "Tools"],
  ["MyPentest · web and API testing", "/mypentest", "Products"],
  ["MyOSINT · public footprint", "/myrecon", "Products"],
  ["All security products", "/products", "Products"],
  ["Sign in · saved websites and reports", "/my-sites", "Account"],
  ["MyPentest dashboard", "/mypentest/app", "Account"],
  ["Plans and pricing", "/pricing", "Company"],
  ["Security services", "/services", "Company"],
  ["Contact a tester", "/contact", "Company"],
  ["Trust and security", "/security-readiness", "Company"],
  ["Example pentest report", "/mypentest/example-report", "Resources"],
  ["Scanner benchmarks", "/benchmarks", "Resources"],
  ["Security guides", "/guides", "Resources"],
  ["Compare products", "/compare", "Resources"],
  ["Security blog", "/blog", "Resources"],
];

export function SiteFinder() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [headings, setHeadings] = useState<string[][]>([]);
  const path = usePathname();
  const open = useCallback(() => {
    setQuery("");
    setHeadings(Array.from(document.querySelectorAll<HTMLElement>("main h2[id]"))
      .filter(h => h.id && h.offsetHeight && h.innerText)
      .map(h => [h.innerText, "#" + encodeURIComponent(h.id), "On this page"]));
    dialog.current?.showModal();
    input.current?.focus();
  }, []);
  useEffect(() => {
    dialog.current?.close();
    function shortcuts(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  }, [path, open]);
  const results = [...headings, ...destinations].filter(item =>
    query.trim().toLowerCase().split(/\s+/).every(word => item.join(" ").toLowerCase().includes(word)));
  return (
    <>
      <button type="button" className="finder-trigger" aria-keyshortcuts="Control+k Meta+k" onClick={open}>
        <Search size={18} /><span className="sr-only">Find a tool or section </span><kbd>Ctrl K</kbd>
      </button>
      <dialog className="finder" ref={dialog} aria-label="Find a tool or section"
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
        onKeyDown={e => {
          if (!["ArrowUp", "ArrowDown", "Enter"].includes(e.key)) return;
          const links = Array.from(dialog.current?.querySelectorAll("a") ?? []);
          if (!links.length) return;
          const index = links.findIndex(link => link === document.activeElement);
          if (e.key === "Enter") {
            if (document.activeElement === input.current) { e.preventDefault(); links[0].click(); }
            return;
          }
          e.preventDefault();
          const next = index + (e.key === "ArrowDown" ? 1 : -1);
          if (next < 0 || next === links.length) input.current?.focus();
          else links[next].focus();
        }}>
        <div>
          <div className="finder-input">
            <Search size={20} />
            <input ref={input} value={query} onChange={e => setQuery(e.target.value)} aria-label="Search tools and page sections" placeholder="Find a tool or section…" />
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close search"><X size={20} /></button>
          </div>
          <div className="finder-results">
            {!results.length && <p role="status">No matches. Try “report”, “website” or “pricing”.</p>}
            {results.map(([name, href, section]) => (
              <Link key={href} href={href} onClick={() => dialog.current?.close()}>
                <small>{section}</small><span>{name}</span>{href.startsWith("#") ? <CornerDownLeft size={16}/> : <ArrowUpRight size={16}/>}
              </Link>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
