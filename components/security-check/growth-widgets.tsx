"use client";

import { useState } from "react";
import { Award, Check, Code2, Copy, Link2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Grade } from "@/lib/domain-intel/report";

/** A live grade badge people can put on their own site or README, and a link to the report. */
export function SecurityBadgeEmbed({
  domain,
  grade,
  score,
  className,
}: {
  domain: string;
  grade: Grade;
  score: number;
  className?: string;
}) {
  const [format, setFormat] = useState<"markdown" | "html">("markdown");
  const [copied, setCopied] = useState<"snippet" | "link" | null>(null);

  const badgeUrl = `${SITE_URL}/api/badge/${encodeURIComponent(domain)}`;
  const reportUrl = `${SITE_URL}/free-website-security-check?domain=${encodeURIComponent(domain)}#checker`;
  const markdown = `[![BugSnaps Security Grade ${grade}](${badgeUrl})](${reportUrl})`;
  const html = `<a href="${reportUrl}" target="_blank" rel="noopener"><img src="${badgeUrl}" alt="BugSnaps Security Grade ${grade} for ${domain}" width="236" height="28" /></a>`;
  const snippet = format === "markdown" ? markdown : html;

  async function copy(text: string, kind: "snippet" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      if (kind === "snippet") trackEvent("badge_copy", { format });
      else trackEvent("share_report_copy", {});
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className={cn("rounded-2xl border-2 border-white/15 bg-background/55 p-5", className)}>
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Award className="h-4 w-4 text-[#ffd02e]" aria-hidden="true" />
            <p className="text-[15px] font-semibold text-foreground">
              {grade === "A" || grade === "B"
                ? `Show off your Grade ${grade} live security badge`
                : `Share this report or embed your live grade badge`}
            </p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-[13.5px]">
            {grade === "A" || grade === "B"
              ? `Drop this live SVG badge in your footer or GitHub README. It refreshes automatically from ${domain} (${score}/100).`
              : `Copy a shareable link for your developer or agency, or embed the live badge. It updates by itself once you fix the issues.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void copy(reportUrl, "link")}
          className="inline-flex min-h-9 flex-none items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-foreground transition-colors hover:border-[#ffd02e] hover:text-[#ffd02e]"
        >
          {copied === "link" ? <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied === "link" ? "Report link copied" : "Copy report link"}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070b17] p-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic SVG badge from our own API */}
        <img
          src={`/api/badge/${encodeURIComponent(domain)}`}
          alt={`BugSnaps Security Grade ${grade} (${score}/100) for ${domain}`}
          height={28}
          loading="lazy"
          className="h-7 w-auto"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {(["markdown", "html"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFormat(tab)}
              aria-pressed={format === tab}
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                format === tab ? "bg-[#ffd02e] text-[#0b1020]" : "border border-white/15 text-muted hover:text-foreground",
              )}
            >
              {tab === "markdown" ? "Markdown" : "HTML"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void copy(snippet, "snippet")}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-accent"
          >
            {copied === "snippet" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied === "snippet" ? "Copied" : "Copy badge"}
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-black/30 px-3 py-2 font-mono text-[11.5px] text-muted-2">
        <Code2 className="mt-0.5 h-3.5 w-3.5 flex-none text-muted-2" aria-hidden="true" />
        <code className="break-all">{snippet}</code>
      </div>
    </div>
  );
}
