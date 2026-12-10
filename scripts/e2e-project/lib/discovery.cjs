"use strict";

const { parseSitemapXml, parseRobotsTxt, getRulesForAgent, parseLlmsTxt } = require("../../e2e-seo/lib/xml-robots-llms.cjs");
const { isStaticAssetUrl } = require("../../e2e-seo/lib/html-parser.cjs");
const { extractPathFromUrl } = require("./dom-extract.cjs");
const { normalizePath } = require("./http.cjs");

const CORE_PRODUCT_ROUTES = ["/mypentest", "/phishing-detector", "/endpointradar", "/myrecon"];

const PRIVATE_ROUTES = [
  "/mypentest/app",
  "/mypentest/app/new",
  "/endpointradar/app",
  "/endpointradar/managed",
  "/phishing-detector/team",
];

const CORE_STATIC_ROUTES = new Set([
  "/",
  "/products",
  "/pricing",
  "/free-tools",
  "/services",
  "/compare",
  "/resources",
  "/blog",
  "/guides",
  "/use-cases",
  "/alternatives",
  "/open-source",
  "/community",
  "/site-map",
  "/solutions",
  "/tools",
  "/contact",
  "/about",
  "/privacy",
  "/terms",
  "/cookies",
  "/cookie-policy",
  "/refund-policy",
  "/data-processing",
  "/responsible-disclosure",
  "/mypentest",
  "/mypentest/how-to-use",
  "/mypentest/example-report",
  "/mypentest/php2shell",
  "/phishing-detector",
  "/endpointradar",
  "/myrecon",
  "/website-security-checklist",
  "/benchmarks",
  "/benchmarks/phishing-link-checker",
  "/compare/phishing-link-checkers",
  "/careers",
  "/personal",
  "/security",
  "/why-bugsnaps",
  "/improvements",
  "/security-playbooks",
  "/security-readiness",
  "/vulnerability-guides",
  "/us-vs-competitors",
  "/free-ai-pentesting",
  "/website-pentesting-ai",
  "/ai-penetration-testing",
  "/penetration-testing",
  "/web-application-pentesting",
  "/api-security-testing",
  "/network-pentesting",
  "/cloud-penetration-testing",
  "/reconnaissance",
  "/continuous-penetration-testing",
]);

const LEGACY_LEAF_PREFIXES = [
  "/blog/",
  "/guides/",
  "/alternatives/",
  "/compare/",
  "/benchmarks/",
  "/services/",
];

function isPrivateRoute(routePath) {
  const p = normalizePath(routePath);
  return (
    p === "/mypentest/app" ||
    p.startsWith("/mypentest/app/") ||
    p.startsWith("/mypentest/api") ||
    p === "/endpointradar/app" ||
    p.startsWith("/endpointradar/app/") ||
    p === "/endpointradar/managed" ||
    p.startsWith("/endpointradar/managed/") ||
    p.startsWith("/endpointradar/api") ||
    p === "/phishing-detector/team" ||
    p.startsWith("/phishing-detector/team/")
  );
}

function isDedicatedLandingRoute(routePath) {
  const p = normalizePath(routePath);
  if (CORE_STATIC_ROUTES.has(p)) return false;
  if (isPrivateRoute(p)) return false;
  if (LEGACY_LEAF_PREFIXES.some((prefix) => p.startsWith(prefix))) return false;
  if (p.startsWith("/use-cases/")) return false;
  return true;
}

function discoverLandingPages(sitemapPaths, pagesMap) {
  // Primary: routes outside core/legacy static clusters (e.g. /solutions/*, /tools/*, product promo sub-clusters)
  const primary = sitemapPaths.filter(isDedicatedLandingRoute);

  // Include /use-cases/* promotional pages that embed local /videos/ regardless of primary count
  const extraUseCases = sitemapPaths.filter((p) => {
    if (!p.startsWith("/use-cases/")) return false;
    const entry = pagesMap?.get(p);
    if (!entry || !entry.videos) return false;
    return entry.videos.videos.some((v) => v.sources.some((s) => s.src.startsWith("/videos/")));
  });
  return [...new Set([...primary, ...extraUseCases])];
}

function matchSingleBrandToken(text) {
  if (!text) return null;
  const matches = [];
  if (/\bMyPentest\b/i.test(text)) matches.push("mypentest");
  if (/\bPhishLens\b/i.test(text)) matches.push("phishlens");
  if (/\bEndpointRadar\b/i.test(text)) matches.push("endpointradar");
  if (/\bMyRecon\b/i.test(text)) matches.push("myrecon");
  return matches.length === 1 ? matches[0] : null;
}

function classifyLandingProduct(routePath, entry) {
  const p = String(routePath || "").toLowerCase();

  // 1. Explicit product identifier in URL
  if (p.includes("mypentest")) return "mypentest";
  if (p.includes("phishlens")) return "phishlens";
  if (p.includes("endpointradar")) return "endpointradar";
  if (p.includes("myrecon")) return "myrecon";

  // 2. Embedded local video source path (/videos/<product>/...)
  if (entry && entry.videos) {
    for (const v of entry.videos.videos) {
      for (const s of v.sources) {
        if (s.src.includes("/videos/mypentest/")) return "mypentest";
        if (s.src.includes("/videos/phishlens/")) return "phishlens";
        if (s.src.includes("/videos/endpointradar/")) return "endpointradar";
        if (s.src.includes("/videos/myrecon/")) return "myrecon";
      }
    }
  }

  // 3. Explicit brand tokens in <h1>, <title>, and breadcrumbs
  if (entry && entry.parsed) {
    const h1 = entry.parsed.headingsMain.find((h) => h.level === 1)?.text || "";
    const fromH1 = matchSingleBrandToken(h1);
    if (fromH1) return fromH1;

    const fromTitle = matchSingleBrandToken(entry.parsed.title || "");
    if (fromTitle) return fromTitle;

    const crumbs = (entry.parsed.breadcrumbs || []).map((b) => b.text).join(" ");
    const fromCrumbs = matchSingleBrandToken(crumbs);
    if (fromCrumbs) return fromCrumbs;

    const combined = `${entry.parsed.title} ${h1} ${crumbs}`;
    if (/\bMyPentest\b/i.test(combined)) return "mypentest";
    if (/\bPhishLens\b/i.test(combined)) return "phishlens";
    if (/\bEndpointRadar\b/i.test(combined)) return "endpointradar";
    if (/\bMyRecon\b/i.test(combined)) return "myrecon";
  }

  // 4. Heuristic URL substrings (fallback when page content has no explicit signal)
  if (p.includes("phishing") || p.includes("bec-") || p.includes("lookalike") || p.includes("dkim") || p.includes("dmarc")) {
    return "phishlens";
  }
  if (p.includes("endpoint") || /(?:^|[/-])edr(?:$|[/-])/.test(p) || p.includes("windows-posture") || p.includes("telemetry")) {
    return "endpointradar";
  }
  if (p.includes("recon") || p.includes("osint") || p.includes("digital-footprint") || p.includes("subdomain")) {
    return "myrecon";
  }
  if (p.includes("pentest") || p.includes("owasp") || p.includes("xss") || p.includes("sqli")) {
    return "mypentest";
  }

  return "unknown";
}

function getClusterKey(routePath) {
  const parts = normalizePath(routePath).split("/").filter(Boolean);
  if (parts.length <= 1) return "static";
  return parts[0];
}

function bfsDepths(graph, startNode = "/") {
  const depths = new Map([[startNode, 0]]);
  const queue = [startNode];
  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    const curDepth = depths.get(cur);
    const neighbors = graph.get(cur);
    if (!neighbors) continue;
    for (const nxt of neighbors) {
      if (!depths.has(nxt)) {
        depths.set(nxt, curDepth + 1);
        queue.push(nxt);
      }
    }
  }
  return depths;
}

function buildLinkGraphs(sitemapPaths, pagesMap, canonicalOrigin = "https://bugsnaps.in") {
  const sitemapSet = new Set(sitemapPaths);
  const fullGraph = new Map();
  const editorialGraph = new Map();
  const inboundCounts = new Map();

  for (const p of sitemapPaths) {
    fullGraph.set(p, new Set());
    editorialGraph.set(p, new Set());
    inboundCounts.set(p, 0);
  }

  for (const srcPath of sitemapPaths) {
    const entry = pagesMap.get(srcPath);
    if (!entry || !entry.parsed) continue;

    for (const l of entry.parsed.linksAll) {
      if (l.href.startsWith("#") || /^(?:mailto:|tel:|javascript:)/i.test(l.href)) continue;
      if (isStaticAssetUrl(l.href)) continue;
      const target = extractPathFromUrl(l.href, canonicalOrigin);
      if (target && sitemapSet.has(target)) {
        fullGraph.get(srcPath).add(target);
      }
    }

    if (srcPath !== "/site-map") {
      for (const l of entry.parsed.linksEditorial) {
        if (l.href.startsWith("#") || /^(?:mailto:|tel:|javascript:)/i.test(l.href)) continue;
        if (isStaticAssetUrl(l.href)) continue;
        const target = extractPathFromUrl(l.href, canonicalOrigin);
        if (target && sitemapSet.has(target)) {
          editorialGraph.get(srcPath).add(target);
        }
      }
    }
  }

  for (const [src, targets] of fullGraph.entries()) {
    for (const tgt of targets) {
      if (tgt !== src) {
        inboundCounts.set(tgt, (inboundCounts.get(tgt) || 0) + 1);
      }
    }
  }

  return {
    fullGraph,
    editorialGraph,
    inboundCounts,
    fullDepths: bfsDepths(fullGraph, "/"),
    editorialDepths: bfsDepths(editorialGraph, "/"),
  };
}

module.exports = {
  CORE_PRODUCT_ROUTES,
  PRIVATE_ROUTES,
  parseSitemapXml,
  parseRobotsTxt,
  getRulesForAgent,
  parseLlmsTxt,
  isPrivateRoute,
  isDedicatedLandingRoute,
  discoverLandingPages,
  classifyLandingProduct,
  getClusterKey,
  bfsDepths,
  buildLinkGraphs,
};
