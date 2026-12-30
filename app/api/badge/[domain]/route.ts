import { NextRequest } from "next/server";
import { normalizeDomain } from "@/lib/domain-intel/dns";
import { runSecurityCheck, type Grade, type SecurityCheckReport } from "@/lib/domain-intel/report";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 25;

const CACHE_TTL_MS = 30 * 60_000;
const MAX_CACHE = 400;
const badgeCache = new Map<string, { at: number; report: SecurityCheckReport }>();

const GRADE_COLORS: Record<Grade, { bg: string; text: string }> = {
  A: { bg: "#146c3f", text: "#ffffff" },
  B: { bg: "#2456f5", text: "#ffffff" },
  C: { bg: "#ffd02e", text: "#0b1020" },
  D: { bg: "#d95b16", text: "#ffffff" },
  F: { bg: "#b01a1a", text: "#ffffff" },
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderSvg(left: string, right: string, rightBg: string, rightText: string): string {
  const safeLeft = escapeXml(left);
  const safeRight = escapeXml(right);
  const leftW = Math.max(108, Math.round(left.length * 6.8 + 26));
  const rightW = Math.max(92, Math.round(right.length * 6.9 + 24));
  const totalW = leftW + rightW;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="28" viewBox="0 0 ${totalW} 28" role="img" aria-label="${safeLeft}: ${safeRight}">`,
    `<title>${safeLeft}: ${safeRight}</title>`,
    `<clipPath id="r"><rect width="${totalW}" height="28" rx="6" fill="#fff"/></clipPath>`,
    `<g clip-path="url(#r)">`,
    `<rect width="${leftW}" height="28" fill="#0b1020"/>`,
    `<rect x="${leftW}" width="${rightW}" height="28" fill="${rightBg}"/>`,
    `<rect x="0.75" y="0.75" width="${totalW - 1.5}" height="26.5" rx="5.5" fill="none" stroke="#0b1020" stroke-width="1.5"/>`,
    `</g>`,
    `<g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11" font-weight="700" text-anchor="middle">`,
    `<circle cx="13" cy="14" r="4" fill="#ffd02e"/>`,
    `<text x="${Math.round((leftW + 12) / 2)}" y="18" fill="#ffffff">${safeLeft}</text>`,
    `<text x="${leftW + Math.round(rightW / 2)}" y="18" fill="${rightText}">${safeRight}</text>`,
    `</g>`,
    `</svg>`,
  ].join("");
}

function svgResponse(svg: string, cacheControl: string) {
  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": cacheControl,
      "Cross-Origin-Resource-Policy": "cross-origin",
      "X-Robots-Tag": "noindex",
    },
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ domain: string }> },
) {
  const { domain: rawParam } = await context.params;
  const cleaned = rawParam.replace(/\.svg$/i, "");
  const domain = normalizeDomain(cleaned);
  if (!domain || !/[a-z]/.test(domain.split(".").pop() ?? "")) {
    return svgResponse(
      renderSvg("BugSnaps Security", "check online", "#2456f5", "#ffffff"),
      "public, max-age=300",
    );
  }

  const cached = badgeCache.get(domain);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    const palette = GRADE_COLORS[cached.report.grade];
    return svgResponse(
      renderSvg("BugSnaps Security", `Grade ${cached.report.grade} · ${cached.report.score}/100`, palette.bg, palette.text),
      "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
    );
  }

  const quota = rateLimit(`badge:${clientKey(request)}`, 20, 60_000);
  if (!quota.allowed) {
    return svgResponse(
      renderSvg("BugSnaps Security", "verify live", "#2456f5", "#ffffff"),
      "public, max-age=60",
    );
  }

  try {
    const report = await runSecurityCheck(domain);
    if (badgeCache.size >= MAX_CACHE) {
      const oldest = badgeCache.keys().next().value;
      if (oldest) badgeCache.delete(oldest);
    }
    badgeCache.set(domain, { at: Date.now(), report });
    const palette = GRADE_COLORS[report.grade];
    return svgResponse(
      renderSvg("BugSnaps Security", `Grade ${report.grade} · ${report.score}/100`, palette.bg, palette.text),
      "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
    );
  } catch {
    return svgResponse(
      renderSvg("BugSnaps Security", "re-check soon", "#414c66", "#ffffff"),
      "public, max-age=300",
    );
  }
}
