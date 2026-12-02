"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  extractPage,
  extractVideos,
  extractAdrViolations,
  checkTextForAdr,
  STALE_NON_EDR_RE,
  extractPricingSignals,
  normalizeForParity,
} = require("../lib/dom-extract.cjs");
const {
  CORE_PRODUCT_ROUTES,
  PRIVATE_ROUTES,
  parseRobotsTxt,
  getRulesForAgent,
  getClusterKey,
} = require("../lib/discovery.cjs");
const {
  safeRmSync,
  runNpm,
  runCmd,
  runPython,
  walkFiles,
  discoverEndpointRadarCli,
  discoverCommunityTools,
  getEdrCliInspection,
  buildEdrScanArgs,
  auditRepoR6,
} = require("../lib/cli-runner.cjs");
const { runCheck, isIsoDateNotFuture } = require("./tier1-smoke-contracts.cjs");

const ISO_DURATION_RE = /^P(?=\d|T\d)(?:\d+Y)?(?:\d+M)?(?:\d+W)?(?:\d+D)?(?:T(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+(?:\.\d+)?S)?)?$/i;

const STOP_QUESTIONS_RE = /\?\s*$/;
const GENERAL_NEGATION_RE =
  /\b(?:not|never|cannot|can't|does\s+not|doesn't|do\s+not|did\s+not|has\s+not|have\s+not|is\s+not|are\s+not|no\s+\w+\s+can|no\s+scanner\s+can|no\s+tool\s+can|neither|nor|unavailable|outside\s+the\s+current|on\s+the\s+roadmap|planned|not\s+currently|no\s+inflated|no\s+borrowed|no\s+testimonials|no\s+completed|pending|without\s+(?:claiming|promising|guaranteeing))\b/i;
const THIRD_PARTY_PROVIDER_RE = /\b(?:vercel|render|firebase|google|aws|cloudflare|github|paypal|razorpay)\b/i;
const CUSTOMER_READINESS_RE =
  /\b(?:preparing\s+for|readiness|for\s+your|auditors?|audit\s+evidence|your\s+(?:soc\s*2|iso\s*27001|compliance)|(?:soc\s*2|iso\s*27001|csa\s*star|pci\s*dss|hipaa)[\s-]+(?:compliant|ready|aligned)\s+(?:penetration\s+test(?:ing)?|pentest(?:ing)?|security\s+test(?:ing)?|audit)?\s*(?:documentation|reports?|reporting|deliverables?|evidence|assessments?|testing))\b/i;

function estimateSerpTitlePixels(title) {
  let px = 0;
  for (const ch of title) {
    if (ch === " ") px += 4.5;
    else if (/[ilI1.,:;|!']/.test(ch)) px += 5;
    else if (/[WMmw@]/.test(ch)) px += 13;
    else if (/[A-Z]/.test(ch)) px += 11;
    else px += 8.5;
  }
  return Math.round(px);
}

function stripBrandSuffix(title) {
  return title.replace(/\s*(?:-|\||–|—)\s*BugSnaps\s*$/i, "").trim();
}

function splitSentences(text) {
  if (!text) return [];
  return text
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/))
    .map((s) => s.trim())
    .filter(Boolean);
}

function minPositive(arr) {
  const pos = (arr || []).filter((n) => Number.isFinite(n) && n > 0);
  return pos.length ? Math.min(...pos) : null;
}

function maxPositive(arr) {
  const pos = (arr || []).filter((n) => Number.isFinite(n) && n > 0);
  return pos.length ? Math.max(...pos) : null;
}

function extractPrimaryBucketBounds(items, currency, isBundle = false) {
  const entries = (items || []).flatMap((item) => item.entries || []).filter((e) => e.currency === currency);
  if (entries.length > 0) {
    const primary = entries.filter((e) => !e.isOneTimeUnlock && !e.isSavingsOrStrike && !e.isComparative);
    const primaryRecurring = primary.filter((e) => e.isRecurring);
    if (primaryRecurring.length > 0) {
      const minRec = minPositive(primaryRecurring.map((e) => e.value));
      return { min: minRec, max: minRec };
    }
    if (primary.length > 0) {
      const minVal = minPositive(primary.map((e) => e.value));
      const maxVal = isBundle ? minVal : maxPositive(primary.map((e) => e.value));
      return { min: minVal, max: maxVal };
    }
    const nonSavings = entries.filter((e) => !e.isSavingsOrStrike && !e.isComparative);
    if (nonSavings.length > 0) {
      const minVal = minPositive(nonSavings.map((e) => e.value));
      return { min: minVal, max: minVal };
    }
  }
  const fallbackVals = (items || []).flatMap((item) => item[currency] || []);
  const minVal = minPositive(fallbackVals);
  return { min: minVal, max: minVal };
}

function extractScopedPriceSummary(scoped, currency) {
  const toolsMin = {};
  const toolsMax = {};
  for (const t of ["mypentest", "phishlens", "endpointradar", "myrecon"]) {
    const b = extractPrimaryBucketBounds(scoped[t], currency, false);
    toolsMin[t] = b.min;
    toolsMax[t] = b.max;
  }
  const bundle = extractPrimaryBucketBounds(scoped.bundle, currency, true).min;
  return { toolsMin, toolsMax, bundle };
}

async function runTier2(ctx) {
  const { client, discovery, pages, landingPaths, graphs, repoRoot, options, todayIST } = ctx;

  // =========================================================================
  // F1 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F1-01", "F1", 2, async (fail) => {
    for (const slug of ["/products/nonexistent-tool-xyz", "/mypentest/nonexistent-subpage"]) {
      const res = await client.getText(slug);
      if (res.status !== 404) {
        fail(slug, `Expected HTTP 404 for unknown product route, got ${res.status}`);
        continue;
      }
      const parsed = extractPage(res.body, slug, client.canonicalOrigin);
      if (!/noindex/i.test(parsed.meta.robots || "") && !/noindex/i.test(res.xRobotsTag || "")) {
        fail(slug, `404 page missing noindex directive`);
      }
      const h1s = parsed.headingsFull.filter((h) => h.level === 1);
      if (h1s.length !== 1) fail(slug, `404 page expected 1 <h1>, found ${h1s.length}`);
      if (!parsed.linksAll.some((l) => l.href === "/" || l.href === `${client.canonicalOrigin}/`)) {
        fail(slug, `404 page missing recovery link to /`);
      }
    }
  });

  await runCheck(ctx, "T2-F1-02", "F1", 2, async (fail) => {
    const sitemapSet = new Set(discovery.sitemapPaths);
    const siteMapLinks = graphs.fullGraph.get("/site-map") || new Set();
    const llmsText = discovery.llmsRes.body || "";
    for (const priv of PRIVATE_ROUTES) {
      const res = await client.getText(priv);
      if (res.status !== 200) {
        fail(priv, `Private route returned HTTP ${res.status} (expected 200 with dual noindex)`);
        continue;
      }
      const parsed = extractPage(res.body, priv, client.canonicalOrigin);
      const hasMetaNoindex = /noindex/i.test(parsed.meta.robots || "");
      const hasHeaderNoindex = /noindex/i.test(res.xRobotsTag || "");
      if (!hasMetaNoindex || !hasHeaderNoindex) {
        fail(priv, `Private route missing dual noindex (meta=${hasMetaNoindex}, X-Robots-Tag=${hasHeaderNoindex})`);
      }
      if (sitemapSet.has(priv)) fail(priv, `Private route leaked into /sitemap.xml`);
      if (siteMapLinks.has(priv)) fail(priv, `Private route leaked into /site-map`);
      if (llmsText.includes(priv)) fail(priv, `Private route leaked into /llms.txt`);
    }
  });

  await runCheck(ctx, "T2-F1-03", "F1", 2, async (fail) => {
    for (const pub of [...CORE_PRODUCT_ROUTES, "/products"]) {
      const entry = pages.get(pub);
      if (!entry || !entry.parsed) continue;
      if (
        /noindex/i.test(entry.parsed.meta.robots || "") ||
        /noindex/i.test(entry.parsed.meta.googlebot || "") ||
        /noindex/i.test(entry.res.xRobotsTag || "")
      ) {
        fail(pub, `Public product page unintentionally carries noindex`);
      }
    }
  });

  await runCheck(ctx, "T2-F1-04", "F1", 2, async (fail) => {
    for (const trail of ["/mypentest/", "/endpointradar/"]) {
      const res = await client.getText(trail);
      if (res.status === 301 || res.status === 308) {
        const expected = trail.slice(0, -1);
        if (!res.location.endsWith(expected)) {
          fail(trail, `Trailing slash redirect location "${res.location}" does not target "${expected}"`);
        }
      } else if (res.status === 200) {
        const parsed = extractPage(res.body, trail.slice(0, -1), client.canonicalOrigin);
        const expectedCan = client.toCanonicalUrl(trail.slice(0, -1));
        if (parsed.canonical !== expectedCan) {
          fail(trail, `Trailing slash 200 page canonical "${parsed.canonical}" != "${expectedCan}"`);
        }
      } else {
        fail(trail, `Unexpected status ${res.status} on trailing slash probe`);
      }
    }
  });

  await runCheck(ctx, "T2-F1-05", "F1", 2, async (fail) => {
    const parsedRobots = parseRobotsTxt(discovery.robotsRes.body || "");
    const mustDisallow = ["/mypentest/app", "/mypentest/api", "/endpointradar/app", "/endpointradar/managed", "/endpointradar/api"];
    for (const agent of ["*", "Googlebot", "GPTBot", "ClaudeBot"]) {
      const rules = getRulesForAgent(parsedRobots, agent);
      if (rules.length === 0) {
        fail("/robots.txt", `Missing crawler rule group for ${agent}`);
        continue;
      }
      for (const pathRule of mustDisallow) {
        if (!rules.some((r) => r.key === "disallow" && r.value.startsWith(pathRule))) {
          fail("/robots.txt", `Agent ${agent} missing Disallow: ${pathRule}`);
        }
      }
    }
  });

  await runCheck(ctx, "T2-F1-06", "F1", 2, async (fail) => {
    for (const rscPath of ["/endpointradar?_rsc=e2e", "/phishing-detector?_rsc=e2e"]) {
      const res = await client.getText(rscPath);
      if (res.status !== 200) {
        fail(rscPath, `RSC variant returned HTTP ${res.status}`);
      } else if (!/\bnoindex\b/i.test(res.xRobotsTag || "")) {
        fail(rscPath, `RSC variant missing X-Robots-Tag: noindex (got "${res.xRobotsTag}")`);
      }
    }
  });

  // =========================================================================
  // F2 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F2-01", "F2", 2, async (fail) => {
    // Verify benign words containing "adr" ("address", "header", "quadratic", "<address>") do NOT trigger false positives
    const benignHtml = `<!doctype html><html><head><title>EndpointRadar EDR — BugSnaps</title>
      <meta name="description" content="Inspect mailing address, header controls, and quadratic risk scoring in EndpointRadar EDR." /></head>
      <body><main><h1>EndpointRadar EDR</h1><p>Check your mailing address, HTTP header posture, and quadratic scoring.</p>
      <address>Bengaluru, India</address></main></body></html>`;
    const benignParsed = extractPage(benignHtml, "/endpointradar", client.canonicalOrigin);
    const benignHits = extractAdrViolations(benignParsed);
    if (benignHits.length > 0) {
      fail("T2-F2-01", `False positive ADR detection on benign words: ${JSON.stringify(benignHits)}`);
    }
  });

  await runCheck(ctx, "T2-F2-02", "F2", 2, async (fail) => {
    // Verify standalone ADR & phrase detector catches real occurrences on live pages + synthetic self-check
    const synthetic = extractPage(
      `<html><head><title>EndpointRadar ADR</title></head><body><main><h1>ADR</h1><p>BugSnaps Automated Detection & Response.</p></main></body></html>`,
      "/synthetic",
      client.canonicalOrigin
    );
    const synHits = extractAdrViolations(synthetic);
    if (synHits.length < 2) {
      fail("T2-F2-02", "ADR detector failed to catch standalone 'ADR' and 'Automated Detection & Response'");
    }
    for (const routePath of discovery.sitemapPaths) {
      const entry = pages.get(routePath);
      if (!entry || !entry.parsed) continue;
      for (const hit of extractAdrViolations(entry.parsed)) {
        fail(routePath, `ADR violation in ${hit.location}: "${hit.snippet}"`);
      }
    }
  });

  await runCheck(ctx, "T2-F2-03", "F2", 2, async (fail) => {
    const checkRoutes = [
      "/endpointradar",
      "/products",
      "/open-source",
      ...landingPaths.filter((p) => ctx.landingProducts.get(p) === "endpointradar"),
    ];
    for (const route of checkRoutes) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) continue;
      if (STALE_NON_EDR_RE.test(entry.parsed.mainText)) {
        fail(route, `Stale 'not an EDR' contradiction in <main>`);
      }
      const faqText = entry.parsed.jsonLdNodes
        .filter((n) => n["@type"] === "FAQPage")
        .flatMap((n) => n.mainEntity || [])
        .map((q) => `${q.name || ""} ${q.acceptedAnswer?.text || ""}`)
        .join(" ");
      if (STALE_NON_EDR_RE.test(faqText)) {
        fail(route, `Stale 'not an EDR' contradiction in FAQPage JSON-LD`);
      }
    }
  });

  await runCheck(ctx, "T2-F2-04", "F2", 2, async (fail) => {
    const sitemapSet = new Set(discovery.sitemapPaths);
    for (const priv of ["/endpointradar/app", "/endpointradar/managed"]) {
      const res = await client.getText(priv);
      if (res.status !== 200) {
        fail(priv, `Expected HTTP 200 on ${priv}, got ${res.status}`);
        continue;
      }
      const parsed = extractPage(res.body, priv, client.canonicalOrigin);
      if (!/noindex/i.test(parsed.meta.robots || "") || !/noindex/i.test(res.xRobotsTag || "")) {
        fail(priv, `${priv} missing dual noindex (meta + X-Robots-Tag)`);
      }
      if (sitemapSet.has(priv)) fail(priv, `${priv} must not appear in /sitemap.xml`);
    }
  });

  await runCheck(ctx, "T2-F2-05", "F2", 2, async (fail) => {
    for (const routePath of discovery.sitemapPaths) {
      const entry = pages.get(routePath);
      if (!entry || !entry.parsed) continue;
      const { parsed } = entry;
      const fields = [
        ["<title>", parsed.title],
        ['meta[name="description"]', parsed.description],
        ['meta[property="og:title"]', parsed.meta["og:title"] || ""],
        ['meta[property="og:description"]', parsed.meta["og:description"] || ""],
      ];
      for (const [label, val] of fields) {
        for (const hit of checkTextForAdr(val, label)) {
          fail(routePath, `ADR found in ${hit.location}: "${hit.snippet}"`);
        }
      }
    }
  });

  await runCheck(ctx, "T2-F2-06", "F2", 2, async (fail) => {
    const insp = getEdrCliInspection(ctx, repoRoot);
    const cli = insp.cli || discoverEndpointRadarCli(repoRoot);
    if (!cli.exists) {
      fail("open-source/endpointradar-edr", "Missing open-source/endpointradar-edr");
      return;
    }
    for (const file of walkFiles(cli.pkgRoot, (f) => /\.(?:py|md|toml|txt|json)$/i.test(f))) {
      const rel = path.relative(repoRoot, file);
      for (const hit of checkTextForAdr(fs.readFileSync(file, "utf8"), rel)) {
        fail(rel, `ADR found in ${hit.location}: "${hit.snippet}"`);
      }
    }
    if (insp.text) {
      for (const hit of checkTextForAdr(insp.text, "CLI --help")) {
        fail("open-source/endpointradar-edr", `ADR found in ${hit.location}: "${hit.snippet}"`);
      }
    }
    if (ctx.edrCliSampleOut) {
      for (const hit of checkTextForAdr(ctx.edrCliSampleOut, "CLI JSON output")) {
        fail("open-source/endpointradar-edr", `ADR found in ${hit.location}: "${hit.snippet}"`);
      }
    }
  });

  // =========================================================================
  // F3 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F3-01", "F3", 2, async (fail) => {
    const titles = new Map();
    const descs = new Map();
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      const { title, description } = entry.parsed;
      if (!title || title.length < 15 || title.length > 65 || estimateSerpTitlePixels(title) > 600) {
        fail(p, `Title boundary violation: len=${title?.length ?? 0}, px=${estimateSerpTitlePixels(title || "")}`);
      }
      if (!description || description.length < 110 || description.length > 165) {
        fail(p, `Description boundary violation: len=${description?.length ?? 0}`);
      }
      if (titles.has(title)) fail(p, `Duplicate title with ${titles.get(title)}`);
      else titles.set(title, p);
      if (descs.has(description)) fail(p, `Duplicate description with ${descs.get(description)}`);
      else descs.set(description, p);
    }
  });

  await runCheck(ctx, "T2-F3-02", "F3", 2, async (fail) => {
    const clusters = [...new Set(landingPaths.map(getClusterKey))].filter((c) => c !== "static");
    const probes = ["/solutions/not-a-real-landing-page-404"];
    if (clusters.length > 0 && !probes.includes(`/${clusters[0]}/not-a-real-landing-page-404`)) {
      probes.push(`/${clusters[0]}/not-a-real-landing-page-404`);
    }
    for (const probe of probes) {
      const res = await client.getText(probe);
      if (res.status !== 404) {
        fail(probe, `Expected HTTP 404 for unknown landing slug, got ${res.status} (soft-404 defect)`);
      } else {
        const parsed = extractPage(res.body, probe, client.canonicalOrigin);
        if (!/noindex/i.test(parsed.meta.robots || "") && !/noindex/i.test(res.xRobotsTag || "")) {
          fail(probe, `404 landing probe missing noindex`);
        }
      }
    }
  });

  await runCheck(ctx, "T2-F3-03", "F3", 2, async (fail) => {
    if (landingPaths.length < 100) {
      fail("/sitemap.xml", `Landing page count ${landingPaths.length} < 100 minimum`);
    }
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      if (entry.parsed.mainSubstantiveWordCount < 300) {
        fail(p, `Thin landing page (${entry.parsed.mainSubstantiveWordCount} < 300 substantive words)`);
      }
    }
  });

  await runCheck(ctx, "T2-F3-04", "F3", 2, async (fail) => {
    const clusters = new Map();
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      const c = getClusterKey(p);
      if (!clusters.has(c)) clusters.set(c, []);
      clusters.get(c).push({ routePath: p, stripped: stripBrandSuffix(entry.parsed.title).toLowerCase() });
    }
    for (const [cluster, items] of clusters.entries()) {
      if (items.length < 5) continue;
      const prefixMap = new Map();
      const suffixMap = new Map();
      for (const item of items) {
        const words = item.stripped.split(/\s+/).filter(Boolean);
        if (words.length >= 4) {
          const p4 = words.slice(0, 4).join(" ");
          if (p4.length >= 28) {
            if (!prefixMap.has(p4)) prefixMap.set(p4, []);
            prefixMap.get(p4).push(item.routePath);
          }
        }
        for (let i = 1; i < words.length; i++) {
          const suf = words.slice(i).join(" ");
          if (suf.length >= 20) {
            if (!suffixMap.has(suf)) suffixMap.set(suf, []);
            suffixMap.get(suf).push(item.routePath);
          }
        }
      }
      for (const [prefix, routes] of prefixMap.entries()) {
        if (routes.length >= 3) {
          fail(routes[0], `Cluster [${cluster}] boilerplate title prefix "${prefix}" shared across ${routes.length} pages`);
        }
      }
      for (const [suf, routes] of suffixMap.entries()) {
        if (routes.length >= 5) {
          fail(routes[0], `Cluster [${cluster}] boilerplate title suffix "${suf}" shared across ${routes.length} pages`);
          break;
        }
      }
    }
  });

  await runCheck(ctx, "T2-F3-05", "F3", 2, async (fail) => {
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      const { parsed } = entry;
      const fullText = [parsed.title, parsed.description, parsed.mainTextNewlined || parsed.mainText].filter(Boolean).join("\n");
      for (const sentence of splitSentences(fullText)) {
        const isQ = STOP_QUESTIONS_RE.test(sentence);
        const hasNeg = GENERAL_NEGATION_RE.test(sentence);
        if (/\b(?:zero|0%?|no|eliminat(?:e|es|ing)|free\s+of|without\s+any)[- ]+false[- ]+positives?\b/i.test(sentence) && !isQ && !hasNeg) {
          fail(p, `AUTH-NO-ZERO-FP violation: "${sentence}"`);
        }
        if (
          (/\b100%\s*(?:detection|accuracy|coverage|catch|recall|precision|secure|safe|protected)\b/i.test(sentence) ||
            /\bguaranteed\s+(?:detection|coverage|compliance|acceptance|security)\b/i.test(sentence)) &&
          !isQ &&
          !hasNeg
        ) {
          fail(p, `AUTH-NO-GUARANTEED-DETECTION violation: "${sentence}"`);
        }
        if (
          /(?:\b(?:bugsnaps|mypentest|endpointradar|phishlens|myrecon)\b[^.!?]{0,70}\b(?:soc\s*2|iso\s*27001|pci\s*dss|hipaa)\b[^.!?]{0,50}\b(?:certified|certification|type\s*ii|attested|audited)\b)/i.test(
            sentence
          ) &&
          !isQ &&
          !hasNeg &&
          !THIRD_PARTY_PROVIDER_RE.test(sentence) &&
          !CUSTOMER_READINESS_RE.test(sentence)
        ) {
          fail(p, `AUTH-NO-SELF-CERT violation: "${sentence}"`);
        }
        if (
          /\b(?:trusted\s+by|used\s+by|over|more\s+than)\s*\d[\d,]*(?:\+|\s*(?:k|thousand|million))?\s+(?:companies|enterprises|teams|customers)\b/i.test(
            sentence
          ) &&
          !isQ &&
          !hasNeg
        ) {
          fail(p, `AUTH-NO-FABRICATED-PROOF violation: "${sentence}"`);
        }
        if (/\bunlimited\s+free\s+scans?\b/i.test(sentence) && !isQ && !hasNeg) {
          fail(p, `AUTH-NO-UNSHIPPED-MYPENTEST-CLAIMS violation: "${sentence}"`);
        }
      }
      for (const node of parsed.jsonLdNodes) {
        for (const k of ["datePublished", "dateModified", "uploadDate"]) {
          if (typeof node[k] === "string" && !isIsoDateNotFuture(node[k], todayIST)) {
            fail(p, `AUTH-NO-FUTURE-DATES violation in JSON-LD.${k}: "${node[k]}"`);
          }
        }
      }
    }
    for (const sm of discovery.sitemapEntries || []) {
      if (sm.lastmod && !isIsoDateNotFuture(sm.lastmod, todayIST)) {
        fail(sm.loc, `Future/invalid sitemap <lastmod>: ${sm.lastmod}`);
      }
    }
  });

  await runCheck(ctx, "T2-F3-06", "F3", 2, async (fail) => {
    const siteMapLinks = graphs.fullGraph.get("/site-map") || new Set();
    for (const p of landingPaths) {
      if ((graphs.inboundCounts.get(p) || 0) < 1) fail(p, "Orphaned landing page (0 inbound links)");
      const fd = graphs.fullDepths.get(p);
      const ed = graphs.editorialDepths.get(p);
      if (fd === undefined || fd > 3) fail(p, `fullGraph depth ${fd ?? "unreachable"} > 3`);
      if (ed === undefined || ed > 3) fail(p, `editorialGraph depth ${ed ?? "unreachable"} > 3`);
      if (!siteMapLinks.has(p)) fail(p, "Landing page missing from /site-map");
    }
  });

  // =========================================================================
  // F4 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F4-01", "F4", 2, async (fail) => {
    const assetUrls = new Map();
    const recordAsset = (url, refRoute) => {
      if (!url) return;
      if (!assetUrls.has(url)) assetUrls.set(url, []);
      assetUrls.get(url).push(refRoute);
    };
    for (const [routePath, entry] of pages.entries()) {
      if (!entry.parsed || !entry.videos) continue;
      for (const v of entry.videos.videos) {
        recordAsset(v.poster, routePath);
        for (const s of v.sources) recordAsset(s.src, routePath);
        for (const t of v.tracks) recordAsset(t.src, routePath);
      }
      for (const vo of entry.parsed.jsonLdNodes.filter((n) => n["@type"] === "VideoObject")) {
        recordAsset(vo.contentUrl, routePath);
        if (typeof vo.thumbnailUrl === "string") recordAsset(vo.thumbnailUrl, routePath);
      }
    }
    await client.runPool([...assetUrls.entries()], async ([url, refs]) => {
      const probe = await client.probeMediaAsset(url);
      if (!probe.ok) {
        fail(refs[0], `Broken video media asset ${url} (HTTP ${probe.status})`);
      }
    });
  });

  await runCheck(ctx, "T2-F4-02", "F4", 2, async (fail) => {
    for (const route of ["/", ...CORE_PRODUCT_ROUTES]) {
      const entry = pages.get(route);
      if (!entry) continue;
      const csp = entry.res.csp || "";
      if (csp) {
        const directives = Object.fromEntries(
          csp
            .split(";")
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) => {
              const [k, ...rest] = p.split(/\s+/);
              return [k.toLowerCase(), rest];
            })
        );
        const mediaSrc = directives["media-src"] || directives["default-src"] || [];
        if (mediaSrc.length > 0 && !mediaSrc.includes("'self'") && !mediaSrc.includes("*")) {
          fail(route, `CSP media-src/default-src (${mediaSrc.join(" ")}) blocks same-origin /videos/*.mp4`);
        }
        if (route === "/" && directives["frame-src"]) {
          const fsList = directives["frame-src"];
          const allowedFrameSources = new Set(["'self'", "https://www.youtube-nocookie.com"]);
          if (!fsList.includes("https://www.youtube-nocookie.com") || fsList.some((src) => !allowedFrameSources.has(src))) {
            fail("/", `Homepage CSP frame-src changed unexpectedly: ${fsList.join(" ")}`);
          }
        }
      }
    }
  });

  await runCheck(ctx, "T2-F4-03", "F4", 2, async (fail) => {
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      if (!entry || !entry.videos) continue;
      for (const v of entry.videos.videos) {
        for (const s of v.sources) {
          if (!s.src.startsWith("/videos/")) continue;
          const probe = await client.probeMediaAsset(s.src);
          if (!probe.ok || !probe.signatures.isMp4) {
            fail(s.src, `Video ${s.src} failed MP4 ftyp header check (status=${probe.status}, isMp4=${probe.signatures.isMp4})`);
          }
        }
        for (const t of v.tracks) {
          if (/\.srt(?:$|\?)/i.test(t.src)) {
            fail(route, `HTML5 <track> uses raw .srt (${t.src}) instead of .vtt`);
          } else if (t.src) {
            const res = await client.getText(t.src);
            if (res.status !== 200 || !res.body.replace(/^\uFEFF/, "").trimStart().startsWith("WEBVTT")) {
              fail(t.src, `<track> ${t.src} is not valid WEBVTT`);
            }
          }
        }
      }
    }
  });

  await runCheck(ctx, "T2-F4-04", "F4", 2, async (fail) => {
    for (const route of ["/", "/mypentest"]) {
      const entry = pages.get(route);
      if (!entry) continue;
      const vid = entry.videos || extractVideos(entry.res.body);
      if (vid.eagerYoutubeIframeCount > 0) {
        fail(route, `Found ${vid.eagerYoutubeIframeCount} eager YouTube <iframe> elements in initial SSR HTML`);
      }
    }
  });

  await runCheck(ctx, "T2-F4-05", "F4", 2, async (fail) => {
    for (const [routePath, entry] of pages.entries()) {
      if (!entry.parsed) continue;
      for (const vo of entry.parsed.jsonLdNodes.filter((n) => n["@type"] === "VideoObject")) {
        if (vo.duration && !ISO_DURATION_RE.test(String(vo.duration))) {
          fail(routePath, `VideoObject invalid ISO-8601 duration: "${vo.duration}"`);
        }
        if (!isIsoDateNotFuture(vo.uploadDate, todayIST)) {
          fail(routePath, `VideoObject invalid or future uploadDate: "${vo.uploadDate}"`);
        }
      }
    }
  });

  await runCheck(ctx, "T2-F4-06", "F4", 2, async (fail) => {
    for (const [routePath, entry] of pages.entries()) {
      if (!entry.videos) continue;
      for (const v of entry.videos.videos) {
        if (v.poster && v.poster.startsWith("/video/")) {
          fail(routePath, `<video poster="${v.poster}"> points to .vercelignore-excluded /video/ instead of /videos/`);
        }
        for (const s of v.sources) {
          if (s.src.startsWith("/video/")) {
            fail(routePath, `<source src="${s.src}"> points to .vercelignore-excluded /video/ instead of /videos/`);
          }
        }
      }
    }
  });

  // =========================================================================
  // F5 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F5-01", "F5", 2, async (fail) => {
    for (const invalidPath of ["/pricing?region=mars", "/pricing?region="]) {
      const res = await client.getText(invalidPath);
      if (res.status !== 200) {
        fail(invalidPath, `Expected HTTP 200 fallback on invalid region param, got ${res.status}`);
        continue;
      }
      const parsed = extractPage(res.body, "/pricing", client.canonicalOrigin);
      const sig = extractPricingSignals(res.body, parsed);
      if (!sig.hasUsd || sig.hasNaNOrUndefined) {
        fail(invalidPath, `Invalid region fallback failed (hasUsd=${sig.hasUsd}, hasNaNOrUndefined=${sig.hasNaNOrUndefined})`);
      }
    }
    const headerInRes = await client.getWithRegion("/pricing", "in", "header");
    if (headerInRes.status !== 200) {
      fail("/pricing", `Header region x-vercel-ip-country: IN returned ${headerInRes.status}`);
    } else {
      const parsed = extractPage(headerInRes.body, "/pricing", client.canonicalOrigin);
      const sig = extractPricingSignals(headerInRes.body, parsed);
      if (!sig.hasInr) {
        fail("/pricing", `Header x-vercel-ip-country: IN did not render INR (₹) pricing`);
      }
    }
  });

  await runCheck(ctx, "T2-F5-02", "F5", 2, async (fail) => {
    const cache = ctx.regionPricingCache || {};
    const inRes = cache.inRes || (await client.getWithRegion("/pricing", "in", "query"));
    const intlRes = cache.intlRes || (await client.getWithRegion("/pricing", "intl", "query"));
    const inParsed = cache.inParsed || extractPage(inRes.body, "/pricing", client.canonicalOrigin);
    const intlParsed = cache.intlParsed || extractPage(intlRes.body, "/pricing", client.canonicalOrigin);
    const inSig = cache.inSig || extractPricingSignals(inRes.body, inParsed);
    const intlSig = cache.intlSig || extractPricingSignals(intlRes.body, intlParsed);

    if (inSig.hasNaNOrUndefined || intlSig.hasNaNOrUndefined) {
      fail("/pricing", "Detected NaN or undefined in rendered pricing output");
    }

    const inScoped = extractScopedPriceSummary(inSig.scopedPrices, "inr");
    const intlScoped = extractScopedPriceSummary(intlSig.scopedPrices, "usd");

    for (const [label, data] of [
      ["INR (?region=in)", inScoped],
      ["USD (?region=intl)", intlScoped],
    ]) {
      const minVals = Object.values(data.toolsMin);
      const maxVals = Object.values(data.toolsMax);
      if (minVals.every((v) => v !== null) && maxVals.every((v) => v !== null) && data.bundle !== null) {
        const minSum = minVals.reduce((a, b) => a + b, 0);
        const maxSum = maxVals.reduce((a, b) => a + b, 0);
        if (data.bundle <= 0 || data.bundle >= maxSum) {
          fail(
            "/pricing",
            `Bundle discount math broken for ${label}: bundle=${data.bundle} must be > 0 and < sum(${maxVals.join("+")}=${maxSum}; minSum=${minSum})`
          );
        }
      } else {
        fail(
          "/pricing",
          `Could not resolve per-tool and bundle scoped prices for ${label} (toolsMin=${JSON.stringify(data.toolsMin)}, toolsMax=${JSON.stringify(data.toolsMax)}, bundle=${data.bundle})`
        );
      }
    }
  });

  await runCheck(ctx, "T2-F5-03", "F5", 2, async (fail) => {
    for (const route of ["/pricing", ...CORE_PRODUCT_ROUTES]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) continue;
      const sig = entry.pricing || extractPricingSignals(entry.res.body, entry.parsed);
      if (!sig.hasTrial7Day) {
        fail(route, `Missing consistent 7-day free trial copy on ${route}`);
      }
      if (sig.liveCheckoutRedirectInTrial) {
        fail(route, `Trial CTA links directly to external live Razorpay/PayPal/Firebase endpoint`);
      }
    }
  });

  await runCheck(ctx, "T2-F5-04", "F5", 2, async (fail) => {
    for (const route of ["/pricing", ...CORE_PRODUCT_ROUTES]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) continue;
      const text = entry.parsed.mainText;
      for (const s of splitSentences(text)) {
        if (/\bunlimited\s+free\s+scans?\b/i.test(s) && !GENERAL_NEGATION_RE.test(s)) {
          fail(route, `Unshipped pricing claim ("unlimited free scans"): "${s}"`);
        }
        if (/\bfree\s+forever\s+enterprise\b/i.test(s) && !GENERAL_NEGATION_RE.test(s)) {
          fail(route, `Fabricated pricing claim ("free forever enterprise"): "${s}"`);
        }
      }
    }
  });

  await runCheck(ctx, "T2-F5-05", "F5", 2, async (fail) => {
    const intlPricingRes = ctx.regionPricingCache?.intlRes || (await client.getWithRegion("/pricing", "intl", "query"));
    const intlPricing =
      ctx.regionPricingCache?.intlSig ||
      extractPricingSignals(intlPricingRes.body, extractPage(intlPricingRes.body, "/pricing", client.canonicalOrigin));
    const routeToTool = {
      "/mypentest": "mypentest",
      "/phishing-detector": "phishlens",
      "/endpointradar": "endpointradar",
      "/myrecon": "myrecon",
    };
    for (const [route, toolId] of Object.entries(routeToTool)) {
      const res = await client.getWithRegion(route, "intl", "query");
      const parsed = extractPage(res.body, route, client.canonicalOrigin);
      const sig = extractPricingSignals(res.body, parsed);
      if (!sig.hasTrial7Day) fail(route, `${route}?region=intl missing 7-day free trial`);
      const catalogEntries = (intlPricing.scopedPrices[toolId] || [])
        .flatMap((item) => item.entries || [])
        .filter((e) => e.currency === "usd" && !e.isSavingsOrStrike && !e.isComparative)
        .map((e) => e.value);
      const catalogPrices = new Set(
        (catalogEntries.length > 0
          ? catalogEntries
          : (intlPricing.scopedPrices[toolId] || []).flatMap((item) => item.usd || [])
        ).filter((v) => v > 0)
      );
      const pagePrices = sig.usdMatches.map((m) => m.value).filter((v) => v !== null && v > 0);
      if (catalogPrices.size > 0 && pagePrices.length > 0 && !pagePrices.some((p) => catalogPrices.has(p))) {
        fail(
          route,
          `${route} USD price(s) [${pagePrices.join(", ")}] drift from /pricing ${toolId} prices [${[...catalogPrices].join(", ")}]`
        );
      }
    }
  });

  await runCheck(ctx, "T2-F5-06", "F5", 2, async (fail) => {
    const pricing = pages.get("/pricing");
    if (!pricing || !pricing.parsed) return;
    const sig = pricing.pricing || extractPricingSignals(pricing.res.body, pricing.parsed);
    if (sig.interactiveTrialNodesCount === 0) {
      fail("/pricing", "No interactive trial CTA/button/form found on /pricing");
    }
    const probeBadQuery = await client.getText("/pricing?trial=invalid&plan=nonexistent");
    if (probeBadQuery.status >= 500) {
      fail("/pricing", `Invalid trial query params caused HTTP ${probeBadQuery.status}`);
    }
  });

  // =========================================================================
  // F6 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F6-01", "F6", 2, async (fail) => {
    const cli = ctx.edrCli || discoverEndpointRadarCli(repoRoot);
    if (!cli.exists || !cli.invokeModule) {
      fail("open-source/endpointradar-edr", "EDR CLI not discovered");
      return;
    }
    const res = runPython(["-m", cli.invokeModule, "--invalid-flag-xyz"], {
      cwd: cli.pkgRoot,
      env: { PYTHONPATH: cli.pythonPath },
    });
    if (res.status === 0) {
      fail("open-source/endpointradar-edr", "EDR CLI should exit non-zero on unknown flag --invalid-flag-xyz");
    }
    if (/Traceback \(most recent call last\)/i.test(res.stderr + res.stdout)) {
      fail("open-source/endpointradar-edr", "EDR CLI leaked raw Python traceback on invalid flag");
    }
  });

  await runCheck(ctx, "T2-F6-02", "F6", 2, async (fail) => {
    const insp = getEdrCliInspection(ctx, repoRoot);
    if (!insp.ok || !insp.cli?.exists || !insp.cli?.invokeModule) {
      fail("open-source/endpointradar-edr", insp.error || "EDR CLI not discovered");
      return;
    }
    const { cli, flags } = insp;
    const env = { PYTHONPATH: cli.pythonPath };
    const args = ["-m", cli.invokeModule];
    const nonexistentTarget = path.join(cli.pkgRoot, "__nonexistent_e2e_target_xyz__");
    if (flags.pathFlag) {
      if (flags.primarySubcommand) args.push(flags.primarySubcommand);
      args.push(flags.pathFlag, nonexistentTarget);
    } else if (flags.subcommands.length > 0) {
      args.push("nonexistent-subcommand-e2e-xyz");
    } else if (flags.positionalTarget) {
      args.push(nonexistentTarget);
    } else {
      args.push("nonexistent-subcommand-e2e-xyz");
    }
    const res = runPython(args, { cwd: cli.pkgRoot, env });
    if (res.status === 0) {
      fail("open-source/endpointradar-edr", `EDR CLI should exit non-zero on invalid target/subcommand (${args.join(" ")})`);
    }
    if (/Traceback \(most recent call last\)/i.test(res.stderr + res.stdout)) {
      fail("open-source/endpointradar-edr", "EDR CLI leaked raw Python traceback on invalid target/subcommand");
    }
  });

  await runCheck(ctx, "T2-F6-03", "F6", 2, async (fail) => {
    const insp = getEdrCliInspection(ctx, repoRoot);
    if (!insp.ok || !insp.cli?.exists || !insp.cli?.invokeModule) {
      fail("open-source/endpointradar-edr", insp.error || "EDR CLI not discovered");
      return;
    }
    const { cli, flags } = insp;
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "bugsnaps-edr-empty-"));
    try {
      const args = buildEdrScanArgs(cli, flags, emptyDir);
      const res = runPython(args, { cwd: cli.pkgRoot, env: { PYTHONPATH: cli.pythonPath } });
      if (res.status !== 0) {
        fail("open-source/endpointradar-edr", `EDR CLI failed on minimal/empty fixture (exit ${res.status}): ${res.stderr || res.stdout}`);
        return;
      }
      try {
        JSON.parse(res.stdout.trim());
      } catch (err) {
        fail("open-source/endpointradar-edr", `EDR CLI empty fixture did not emit valid JSON: ${err.message}`);
      }
    } finally {
      safeRmSync(emptyDir);
    }
  });

  await runCheck(ctx, "T2-F6-04", "F6", 2, async (fail) => {
    const comm = ctx.commTools || discoverCommunityTools(repoRoot);
    if (!comm.exists) {
      fail("open-source/community-tools", "Community tools directory not found");
      return;
    }
    if (comm.pythonPackages.length === 0 && comm.nodePackages.length === 0) {
      fail("open-source/community-tools", "No runnable community tools packages discovered");
      return;
    }
    for (const pkg of comm.pythonPackages) {
      if (!pkg.invokeModule) {
        fail(`open-source/community-tools/${pkg.name}`, `Community Python package ${pkg.name} missing module entrypoint`);
        continue;
      }
      const res = runPython(["-m", pkg.invokeModule, "--invalid-flag-xyz"], {
        cwd: pkg.pkgRoot,
        env: { PYTHONPATH: pkg.pythonPath },
      });
      if (res.status === 0) {
        fail(`open-source/community-tools/${pkg.name}`, `Community Python CLI (-m ${pkg.invokeModule}) should exit non-zero on invalid flag`);
      }
      if (/Traceback \(most recent call last\)/i.test(res.stderr + res.stdout)) {
        fail(`open-source/community-tools/${pkg.name}`, `Community Python CLI (-m ${pkg.invokeModule}) leaked raw Python traceback on invalid flag`);
      }
    }
    for (const npkg of comm.nodePackages) {
      if (!npkg.entryScript || !fs.existsSync(npkg.entryScript)) continue;
      const res = runCmd(process.execPath, [npkg.entryScript, "--invalid-flag-xyz"], { cwd: npkg.pkgRoot });
      if (res.status === 0) {
        fail(`open-source/community-tools/${npkg.name}`, `Community Node CLI (${npkg.name}) should exit non-zero on invalid command/flag`);
      }
      if (/\b(?:TypeError|ReferenceError|SyntaxError):/.test(res.stderr + res.stdout)) {
        fail(`open-source/community-tools/${npkg.name}`, `Community Node CLI (${npkg.name}) threw unhandled JS error on invalid flag`);
      }
    }
  });

  await runCheck(ctx, "T2-F6-05", "F6", 2, async (fail) => {
    const ossDir = path.join(repoRoot, "open-source");
    if (!fs.existsSync(ossDir)) {
      fail("open-source/", "Missing open-source/ for Python compile check");
      return;
    }
    const comp = runPython(
      [
        "-c",
        "import pathlib, sys; [compile(p.read_text(encoding='utf-8'), str(p), 'exec') for p in sorted(pathlib.Path(sys.argv[1]).rglob('*.py'))]",
        ossDir,
      ],
      { cwd: repoRoot }
    );
    if (comp.status !== 0) {
      fail("open-source/", `Python syntax compile check failed under local python runtime: ${comp.stderr || comp.stdout}`);
    }
    const cli = ctx.edrCli || discoverEndpointRadarCli(repoRoot);
    if (cli.exists && cli.moduleName) {
      const imp = runPython(["-c", `import ${cli.moduleName}`], {
        cwd: cli.pkgRoot,
        env: { PYTHONPATH: cli.pythonPath },
      });
      if (imp.status !== 0) {
        fail("open-source/endpointradar-edr", `Python import ${cli.moduleName} failed: ${imp.stderr}`);
      }
    }
  });

  await runCheck(ctx, "T2-F6-06", "F6", 2, async (fail) => {
    for (const route of ["/open-source", "/community"]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, `Missing ${route}`);
        continue;
      }
      const { parsed } = entry;
      if (!parsed.title || parsed.title.length > 65) {
        fail(route, `Title length ${parsed.title?.length ?? 0} > 65`);
      }
      if (!parsed.description || parsed.description.length < 110 || parsed.description.length > 165) {
        fail(route, `Description length ${parsed.description?.length ?? 0} outside [110, 165]`);
      }
      if (parsed.canonical !== client.toCanonicalUrl(route)) {
        fail(route, `Canonical "${parsed.canonical}" mismatch`);
      }
    }
  });

  // =========================================================================
  // F7 Boundaries (6 tests)
  // =========================================================================
  await runCheck(ctx, "T2-F7-01", "F7", 2, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    for (const hit of r6.secretHits) {
      fail(hit.file, `Live secret pattern (${hit.pattern}) found in ${hit.file}`);
    }
  });

  await runCheck(ctx, "T2-F7-02", "F7", 2, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    for (const f of r6.forbiddenFiles) {
      if (f === ".vercel" || f.includes(".env")) {
        fail(f, `Forbidden local-safety file/directory present: ${f}`);
      }
    }
  });

  await runCheck(ctx, "T2-F7-03", "F7", 2, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    for (const f of r6.forbiddenFiles) {
      if (f.includes(".pypirc") || f.includes(".npmrc") || f === "vercel.json") {
        fail(f, `External package/deploy publish config present: ${f}`);
      }
    }
  });

  await runCheck(ctx, "T2-F7-04", "F7", 2, async (fail) => {
    if (options.isSelfTest) return;
    if (options.withBuild) {
      const tsc = runCmd(process.platform === "win32" ? "npx.cmd" : "npx", ["tsc", "--noEmit"], {
        cwd: repoRoot,
        shell: process.platform === "win32",
      });
      if (tsc.status !== 0) {
        fail("npx tsc --noEmit", `TypeScript check failed: ${tsc.stderr || tsc.stdout}`);
      }
    }
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));
    if (!pkg.scripts?.lint || !pkg.scripts?.build) {
      fail("package.json", "package.json missing lint or build script");
    }
  });

  await runCheck(ctx, "T2-F7-05", "F7", 2, async (fail) => {
    for (const routePath of [...CORE_PRODUCT_ROUTES, "/", "/pricing", "/open-source", "/community", ...landingPaths.slice(0, 20)]) {
      const entry = pages.get(routePath);
      if (!entry || !entry.parsed) continue;
      if (entry.parsed.prefetchLinks.length > 3) {
        fail(routePath, `Prefetch link count ${entry.parsed.prefetchLinks.length} exceeds budget of 3`);
      }
    }
  });

  await runCheck(ctx, "T2-F7-06", "F7", 2, async (fail) => {
    const robots = discovery.robotsRes.body || "";
    const sitemap = discovery.sitemapRes.body || "";
    for (const forbidden of ["/Recon-main", "/video/", "/clients/", "/docs/security/", "/open-source/"]) {
      // Allow /open-source exact route in sitemap; only forbid raw filesystem .py or subpaths like /open-source/endpointradar-edr/
      if (forbidden === "/open-source/") {
        if (/\/open-source\/[^\s<"]+\.py/i.test(sitemap) || /\/open-source\/[^\s<"]+\.py/i.test(robots)) {
          fail("/sitemap.xml", `Raw Python file path leaked under /open-source/`);
        }
        continue;
      }
      if (sitemap.includes(forbidden)) fail("/sitemap.xml", `Local-only path "${forbidden}" leaked in sitemap.xml`);
    }
  });
}

module.exports = {
  runTier2,
};
