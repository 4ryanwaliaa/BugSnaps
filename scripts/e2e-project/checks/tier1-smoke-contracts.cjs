"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  extractAdrViolations,
  checkTextForAdr,
  STALE_NON_EDR_RE,
  extractPricingSignals,
  extractNavAndFooter,
  normalizeForParity,
} = require("../lib/dom-extract.cjs");
const {
  CORE_PRODUCT_ROUTES,
  parseRobotsTxt,
  getRulesForAgent,
  parseLlmsTxt,
} = require("../lib/discovery.cjs");
const {
  runPython,
  walkFiles,
  discoverEndpointRadarCli,
  discoverCommunityTools,
  parseRootHelpSubcommands,
  parseCliHelpFlags,
  getEdrCliInspection,
  buildEdrScanArgs,
  runPythonTests,
  runNodePackageTests,
  auditRepoR6,
  runNpm,
  runCmd,
} = require("../lib/cli-runner.cjs");

async function runCheck(ctx, id, feature, tier, fn) {
  if (ctx.options.features) {
    const parts = String(feature).split("+");
    if (!parts.some((p) => ctx.options.features.has(p))) {
      return;
    }
  }
  const localErrors = [];
  const assertFail = (url, message, meta = {}) => {
    localErrors.push({ url, message, meta });
    ctx.fail(id, url, message, { feature, tier, ...meta });
  };
  try {
    await fn(assertFail);
  } catch (err) {
    assertFail("runner", `Unhandled check exception: ${err.message || String(err)}`);
  }
  ctx.recordTestResult({
    id,
    feature,
    tier,
    passed: localErrors.length === 0,
    errorCount: localErrors.length,
  });
}

function getH1s(parsed) {
  if (!parsed) return [];
  return (parsed.headingsMain.length ? parsed.headingsMain : parsed.headingsFull).filter((h) => h.level === 1);
}

function isIsoDateNotFuture(dateStr, todayIST) {
  const m = String(dateStr || "").match(/^(\d{4}-\d{2}-\d{2})/);
  if (!m) return false;
  const iso = m[1];
  const ts = Date.parse(`${iso}T00:00:00Z`);
  if (!Number.isFinite(ts) || new Date(ts).toISOString().slice(0, 10) !== iso) return false;
  return iso <= todayIST;
}

function inspectCliHelpFlags(helpText) {
  const subcommands = parseRootHelpSubcommands(helpText);
  const base = parseCliHelpFlags(helpText, subcommands[0] || null);
  return { ...base, subcommands, primarySubcommand: subcommands[0] || null };
}

async function runTier1(ctx) {
  const { client, discovery, pages, landingPaths, landingProducts, graphs, repoRoot, options, todayIST } = ctx;

  // =========================================================================
  // F1: Dedicated Product Pages & Mainstream MyPentest Positioning (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F1-01", "F1", 1, async (fail) => {
    const expectedNames = {
      "/mypentest": /\bMyPentest\b/i,
      "/phishing-detector": /\bPhishLens\b/i,
      "/endpointradar": /\bEndpointRadar\b/i,
      "/myrecon": /\bMyRecon\b/i,
    };
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      if (!entry || entry.res.status !== 200 || !entry.res.contentType.includes("text/html") || !entry.parsed) {
        fail(route, `Product route must return HTTP 200 text/html (got ${entry?.res.status ?? 0})`);
        continue;
      }
      const h1s = getH1s(entry.parsed);
      if (h1s.length !== 1) {
        fail(route, `Expected exactly 1 <h1>, found ${h1s.length}`);
      }
      if (!expectedNames[route].test(entry.parsed.mainText)) {
        fail(route, `Main content missing expected product name (${expectedNames[route]})`);
      }
    }
  });

  await runCheck(ctx, "T1-F1-02", "F1", 1, async (fail) => {
    const home = pages.get("/");
    if (!home || !home.parsed) {
      fail("/", "Homepage missing or failed to parse");
      return;
    }
    const navFooter = home.navFooter || extractNavAndFooter(home.res.body, client.canonicalOrigin);
    for (const route of CORE_PRODUCT_ROUTES) {
      if (!navFooter.mainPaths.has(route)) {
        fail("/", `Homepage <main> missing link to product page ${route}`);
      }
    }
    // Check MyPentest primary positioning (first product link in <main> or hero mention)
    const firstProductLink = navFooter.mainLinks.find((l) => CORE_PRODUCT_ROUTES.includes(l.path));
    if (!/\bMyPentest\b/i.test(home.parsed.mainText)) {
      fail("/", "Homepage <main> does not mention MyPentest");
    } else if (firstProductLink && firstProductLink.path !== "/mypentest") {
      // Allow hero primary CTA to /mypentest or /mypentest/app as primary; only fail if another product is positioned before MyPentest everywhere
      const hasMypentestHero = navFooter.mainLinks
        .slice(0, 8)
        .some((l) => l.path === "/mypentest" || (l.path && l.path.startsWith("/mypentest/")));
      if (!hasMypentestHero) {
        fail("/", `Expected MyPentest as primary hero/first product CTA; first product link was ${firstProductLink.path}`);
      }
    }
  });

  await runCheck(ctx, "T1-F1-03", "F1", 1, async (fail) => {
    const prod = pages.get("/products");
    if (!prod || prod.res.status !== 200 || !prod.parsed) {
      fail("/products", `/products must return HTTP 200 text/html (got ${prod?.res.status ?? 0})`);
      return;
    }
    const navFooter = prod.navFooter || extractNavAndFooter(prod.res.body, client.canonicalOrigin);
    for (const name of ["MyPentest", "PhishLens", "EndpointRadar", "MyRecon"]) {
      if (!new RegExp(`\\b${name}\\b`, "i").test(prod.parsed.mainText)) {
        fail("/products", `/products <main> missing product name: ${name}`);
      }
    }
    for (const route of CORE_PRODUCT_ROUTES) {
      if (!navFooter.mainPaths.has(route)) {
        fail("/products", `/products <main> missing link to ${route}`);
      }
    }
    const mypentestIdx = prod.parsed.mainText.search(/\bMyPentest\b/i);
    if (mypentestIdx === -1) {
      fail("/products", "/products must showcase MyPentest as main tool");
    }
  });

  await runCheck(ctx, "T1-F1-04", "F1", 1, async (fail) => {
    for (const route of ["/", "/mypentest"]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, `Page missing or unparsed for navbar check`);
        continue;
      }
      const nf = entry.navFooter || extractNavAndFooter(entry.res.body, client.canonicalOrigin);
      const headerOrNav = nf.headerPaths;
      for (const reqRoute of ["/products", "/mypentest", "/pricing", "/free-tools", "/services", "/resources", "/contact", "/mypentest/app/new"]) {
        if (!headerOrNav.has(reqRoute)) {
          fail(route, `Navbar/header missing required link ${reqRoute}`);
        }
      }
      const hasAllFourOrProductsHub =
        headerOrNav.has("/phishing-detector") &&
        headerOrNav.has("/endpointradar") &&
        headerOrNav.has("/myrecon");
      if (!hasAllFourOrProductsHub) {
        fail(route, "Navbar/header must promote discovery across PhishLens, EndpointRadar, and MyRecon");
      }
      for (const secondaryPath of ["/compare", "/open-source", "/community"]) {
        if (headerOrNav.has(secondaryPath) || !nf.footerPaths.has(secondaryPath)) {
          fail(route, `Expected ${secondaryPath} in the footer only`);
        }
      }
    }
  });

  await runCheck(ctx, "T1-F1-05", "F1", 1, async (fail) => {
    for (const route of ["/", "/mypentest"]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, `Page missing for footer variant check`);
        continue;
      }
      const nf = entry.navFooter || extractNavAndFooter(entry.res.body, client.canonicalOrigin);
      for (const reqRoute of [...CORE_PRODUCT_ROUTES, "/products", "/pricing"]) {
        if (!nf.footerPaths.has(reqRoute)) {
          fail(route, `Footer missing required link ${reqRoute}`);
        }
      }
    }
  });

  await runCheck(ctx, "T1-F1-06", "F1", 1, async (fail) => {
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, "Missing parsed page for JSON-LD check");
        continue;
      }
      const appNode = entry.parsed.jsonLdNodes.find(
        (n) => n["@type"] === "SoftwareApplication" || n["@type"] === "Service"
      );
      if (!appNode) {
        fail(route, "Missing SoftwareApplication or Service JSON-LD");
        continue;
      }
      if (!appNode.name || typeof appNode.name !== "string") {
        fail(route, "Product JSON-LD missing name");
      }
      const expectedCanonical = client.toCanonicalUrl(route);
      if (appNode.url !== expectedCanonical) {
        fail(route, `Product JSON-LD url "${appNode.url}" does not match canonical "${expectedCanonical}"`);
      }
      if (appNode["@type"] === "SoftwareApplication") {
        if (!appNode.applicationCategory) fail(route, "SoftwareApplication JSON-LD missing applicationCategory");
        if (!appNode.operatingSystem) fail(route, "SoftwareApplication JSON-LD missing operatingSystem");
      }
      if (!appNode.publisher) {
        fail(route, "Product JSON-LD missing publisher");
      }
    }
  });

  // =========================================================================
  // F2: EndpointRadar EDR Positioning & Zero Unintended ADR Naming (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F2-01", "F2", 1, async (fail) => {
    const entry = pages.get("/endpointradar");
    if (!entry || !entry.parsed) {
      fail("/endpointradar", "Missing /endpointradar page");
      return;
    }
    const { parsed } = entry;
    const hasEdrInMain = /\b(?:EDR|Endpoint Detection and Response)\b/i.test(parsed.mainText);
    const hasEdrInMeta = /\b(?:EDR|Endpoint Detection and Response)\b/i.test(`${parsed.title} ${parsed.description}`);
    if (!hasEdrInMain) {
      fail("/endpointradar", "/endpointradar <main> must position EndpointRadar as EDR / Endpoint Detection and Response");
    }
    if (!hasEdrInMeta) {
      fail("/endpointradar", "/endpointradar <title>/<meta description> must reflect EDR positioning");
    }
    if (STALE_NON_EDR_RE.test(parsed.mainText)) {
      fail("/endpointradar", "Found stale 'not an EDR' disclaimer on /endpointradar");
    }
  });

  await runCheck(ctx, "T1-F2-02", "F2", 1, async (fail) => {
    for (const route of ["/", "/products"]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, `Missing ${route} for EDR positioning check`);
        continue;
      }
      if (!/\bEndpointRadar\b/i.test(entry.parsed.mainText) || !/\b(?:EDR|Endpoint Detection)/i.test(entry.parsed.mainText)) {
        fail(route, `${route} must describe EndpointRadar with EDR / Endpoint Detection positioning`);
      }
      if (STALE_NON_EDR_RE.test(entry.parsed.mainText)) {
        fail(route, `${route} contains stale 'not an EDR' disclaimer`);
      }
    }
  });

  await runCheck(ctx, "T1-F2-03", "F2", 1, async (fail) => {
    for (const routePath of discovery.sitemapPaths) {
      const entry = pages.get(routePath);
      if (!entry || !entry.parsed) continue;
      const hits = extractAdrViolations(entry.parsed);
      for (const hit of hits) {
        fail(routePath, `Unintended ADR reference in ${hit.location}: "${hit.snippet}"`);
      }
    }
  });

  await runCheck(ctx, "T1-F2-04", "F2", 1, async (fail) => {
    const readmePath = path.join(repoRoot, "README.md");
    if (fs.existsSync(readmePath)) {
      const hits = checkTextForAdr(fs.readFileSync(readmePath, "utf8"), "README.md");
      for (const h of hits) fail("README.md", `Unintended ADR reference in ${h.location}: "${h.snippet}"`);
    }
    const ossDir = path.join(repoRoot, "open-source");
    if (fs.existsSync(ossDir)) {
      for (const mdFile of walkFiles(ossDir, (f) => f.endsWith(".md"))) {
        const rel = path.relative(repoRoot, mdFile);
        const hits = checkTextForAdr(fs.readFileSync(mdFile, "utf8"), rel);
        for (const h of hits) fail(rel, `Unintended ADR reference in ${h.location}: "${h.snippet}"`);
      }
    }
  });

  await runCheck(ctx, "T1-F2-05", "F2", 1, async (fail) => {
    const entry = pages.get("/endpointradar");
    if (!entry || !entry.parsed) {
      fail("/endpointradar", "Missing /endpointradar page for FAQ parity check");
      return;
    }
    const faqSchema = entry.parsed.jsonLdNodes.find((n) => n["@type"] === "FAQPage");
    const visibleItems = entry.parsed.faqSections.flatMap((s) => s.items);
    if (!faqSchema || !Array.isArray(faqSchema.mainEntity) || faqSchema.mainEntity.length === 0) {
      fail("/endpointradar", "/endpointradar missing FAQPage JSON-LD");
      return;
    }
    if (visibleItems.length === 0) {
      fail("/endpointradar", "/endpointradar missing visible FAQ section in <main>");
      return;
    }
    const mainNorm = normalizeForParity(entry.parsed.mainText);
    for (const q of faqSchema.mainEntity) {
      const nq = normalizeForParity(q.name || "");
      const na = normalizeForParity(q.acceptedAnswer?.text || "");
      if (STALE_NON_EDR_RE.test(`${nq} ${na}`)) {
        fail("/endpointradar", `FAQPage JSON-LD contains stale 'not an EDR' contradiction: "${q.name}"`);
      }
      if (nq && !mainNorm.includes(nq)) {
        fail("/endpointradar", `FAQPage question not visible in <main>: "${q.name}"`);
      }
    }
  });

  await runCheck(ctx, "T1-F2-06", "F2", 1, async (fail) => {
    const guideTargets = discovery.sitemapPaths.filter(
      (p) => p === "/guides/free-agentless-edr-vs-windows-security-assessment" || p.includes("edr") || p.includes("endpointradar")
    );
    for (const routePath of guideTargets) {
      const entry = pages.get(routePath);
      if (!entry || !entry.parsed) continue;
      if (STALE_NON_EDR_RE.test(entry.parsed.mainText)) {
        fail(routePath, `EndpointRadar/EDR guide contains stale 'not an EDR' contradiction`);
      }
    }
  });

  // =========================================================================
  // F3: 100-200+ Indexed SEO & Promotional Landing Pages (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F3-01", "F3", 1, async (fail) => {
    const { sitemapRes, parsedSitemap } = discovery;
    if (sitemapRes.status !== 200 || !sitemapRes.contentType.includes("xml")) {
      fail("/sitemap.xml", `/sitemap.xml must return HTTP 200 xml (got ${sitemapRes.status})`);
      return;
    }
    if (!parsedSitemap.isUrlset || parsedSitemap.errors.length > 0) {
      fail("/sitemap.xml", `Sitemap XML errors: ${parsedSitemap.errors.join("; ")}`);
    }
    if (landingPaths.length < 100) {
      fail("/sitemap.xml", `Expected >= 100 promotional/SEO landing pages in sitemap.xml, found ${landingPaths.length}`);
    }
  });

  await runCheck(ctx, "T1-F3-02", "F3", 1, async (fail) => {
    const counts = { mypentest: 0, phishlens: 0, endpointradar: 0, myrecon: 0, unknown: 0 };
    for (const p of landingPaths) {
      const prod = landingProducts.get(p) || "unknown";
      counts[prod] = (counts[prod] || 0) + 1;
    }
    for (const prod of ["mypentest", "phishlens", "endpointradar", "myrecon"]) {
      if (counts[prod] < 20) {
        fail("/sitemap.xml", `Landing page count for ${prod} is ${counts[prod]} (< 20 required for balanced 4-product distribution)`);
      }
    }
  });

  await runCheck(ctx, "T1-F3-03", "F3", 1, async (fail) => {
    const seenTitles = new Map();
    const seenDescs = new Map();
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || entry.res.status !== 200 || !entry.res.contentType.includes("text/html") || !entry.parsed) {
        fail(p, `Landing page failed HTTP 200 text/html check (status=${entry?.res.status ?? 0})`);
        continue;
      }
      const { parsed } = entry;
      const expectedCanonical = client.toCanonicalUrl(p);
      if (parsed.canonical !== expectedCanonical) {
        fail(p, `Canonical mismatch: expected "${expectedCanonical}", got "${parsed.canonical}"`);
      }
      if (!parsed.title || parsed.title.length < 15 || parsed.title.length > 65) {
        fail(p, `Title length ${parsed.title?.length ?? 0} outside [15, 65]`);
      } else if (seenTitles.has(parsed.title)) {
        fail(p, `Duplicate title "${parsed.title}" (also on ${seenTitles.get(parsed.title)})`);
      } else {
        seenTitles.set(parsed.title, p);
      }

      if (!parsed.description || parsed.description.length < 110 || parsed.description.length > 165) {
        fail(p, `Description length ${parsed.description?.length ?? 0} outside [110, 165]`);
      } else if (seenDescs.has(parsed.description)) {
        fail(p, `Duplicate description (also on ${seenDescs.get(parsed.description)})`);
      } else {
        seenDescs.set(parsed.description, p);
      }

      const h1s = getH1s(parsed);
      if (h1s.length !== 1) {
        fail(p, `Expected 1 <h1> on landing page, found ${h1s.length}`);
      }
    }
  });

  await runCheck(ctx, "T1-F3-04", "F3", 1, async (fail) => {
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      const { parsed } = entry;
      if (parsed.mainSubstantiveWordCount < 300) {
        fail(p, `Landing page substantive word count ${parsed.mainSubstantiveWordCount} < 300`);
      }
      const bcSchema = parsed.jsonLdNodes.find((n) => n["@type"] === "BreadcrumbList");
      if (!parsed.breadcrumbs || parsed.breadcrumbs.length < 3 || !bcSchema) {
        fail(p, `Landing page missing >= 3 visible breadcrumbs or BreadcrumbList JSON-LD`);
      }
      const faqSchema = parsed.jsonLdNodes.find((n) => n["@type"] === "FAQPage");
      if (!faqSchema || !Array.isArray(faqSchema.mainEntity) || faqSchema.mainEntity.length === 0) {
        fail(p, `Landing page missing FAQPage JSON-LD`);
      }
    }
  });

  await runCheck(ctx, "T1-F3-05", "F3", 1, async (fail) => {
    const siteMapTargets = graphs.fullGraph.get("/site-map") || new Set();
    for (const p of landingPaths) {
      if (!siteMapTargets.has(p)) {
        fail(p, `Landing page missing from /site-map`);
      }
      const edDepth = graphs.editorialDepths.get(p);
      if (edDepth === undefined || edDepth > 3) {
        fail(p, `Landing page editorial click depth from / is ${edDepth ?? "unreachable"} (> 3)`);
      }
    }
  });

  await runCheck(ctx, "T1-F3-06", "F3", 1, async (fail) => {
    const { robotsRes, llmsRes, sitemapPaths } = discovery;
    if (robotsRes.status !== 200) {
      fail("/robots.txt", `/robots.txt returned status ${robotsRes.status}`);
    } else {
      const parsedRobots = parseRobotsTxt(robotsRes.body);
      if (!parsedRobots.sitemaps.includes("https://bugsnaps.in/sitemap.xml")) {
        fail("/robots.txt", "robots.txt missing Sitemap: https://bugsnaps.in/sitemap.xml");
      }
      const starRules = getRulesForAgent(parsedRobots, "*");
      if (!starRules.some((r) => r.key === "allow" && r.value === "/")) {
        fail("/robots.txt", "robots.txt User-agent * missing Allow: /");
      }
    }

    if (llmsRes.status !== 200 || !llmsRes.contentType.includes("text/plain")) {
      fail("/llms.txt", `/llms.txt must return 200 text/plain (got ${llmsRes.status} ${llmsRes.contentType})`);
    } else {
      const parsedLlms = parseLlmsTxt(llmsRes.body);
      if (!parsedLlms.sitemaps.includes("https://bugsnaps.in/sitemap.xml")) {
        fail("/llms.txt", "llms.txt missing Sitemap: https://bugsnaps.in/sitemap.xml");
      }
      const llmsPaths = new Set(
        parsedLlms.links
          .map((l) => {
            try {
              return new URL(l.url).pathname.replace(/\/+$/, "") || "/";
            } catch {
              return null;
            }
          })
          .filter(Boolean)
      );
      for (const reqRoute of [...CORE_PRODUCT_ROUTES, "/open-source", "/pricing"]) {
        if (!llmsPaths.has(reqRoute)) {
          fail("/llms.txt", `llms.txt missing canonical link for ${reqRoute}`);
        }
      }
      const sitemapSet = new Set(sitemapPaths);
      for (const lp of llmsPaths) {
        if (!sitemapSet.has(lp)) {
          fail("/llms.txt", `llms.txt links to ${lp} which is absent from /sitemap.xml`);
        }
      }
    }
  });

  // =========================================================================
  // F4: Product Videos Integration (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F4-01", "F4", 1, async (fail) => {
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      if (!entry || !entry.videos) {
        fail(route, "Missing page or video extraction");
        continue;
      }
      const localVids = entry.videos.videos.filter((v) =>
        v.sources.some((s) => s.src.startsWith("/videos/") && s.type.includes("video/mp4"))
      );
      if (localVids.length === 0) {
        fail(route, `Product page missing native <video> with <source src="/videos/..." type="video/mp4">`);
      } else if (!localVids.some((v) => Boolean(v.poster))) {
        fail(route, `Product page <video> missing poster attribute`);
      }
    }
  });

  await runCheck(ctx, "T1-F4-02", "F4", 1, async (fail) => {
    const mp4Urls = new Set();
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      for (const v of entry?.videos?.videos || []) {
        for (const s of v.sources) {
          if (s.src.startsWith("/videos/")) mp4Urls.add(s.src);
        }
      }
    }
    if (mp4Urls.size === 0) {
      fail("/videos/", "No local /videos/*.mp4 sources discovered on product pages");
      return;
    }
    await client.runPool([...mp4Urls], async (src) => {
      const probe = await client.probeMediaAsset(src);
      if (!probe.ok) {
        fail(src, `Video asset returned HTTP ${probe.status} (${probe.error || "failed"})`);
      } else {
        if (!probe.contentType.includes("video/mp4")) {
          fail(src, `Expected Content-Type video/mp4, got "${probe.contentType}"`);
        }
        if (probe.totalBytes <= 100 * 1024) {
          fail(src, `Video file size ${probe.totalBytes} bytes is unexpectedly small (<= 100 KB)`);
        }
      }
    });
  });

  await runCheck(ctx, "T1-F4-03", "F4", 1, async (fail) => {
    const posters = new Set();
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      for (const v of entry?.videos?.videos || []) {
        if (v.poster) posters.add(v.poster);
      }
    }
    if (posters.size === 0) {
      fail("/videos/", "No <video poster> URLs found on product pages");
      return;
    }
    await client.runPool([...posters], async (poster) => {
      const probe = await client.probeMediaAsset(poster);
      if (!probe.ok) {
        fail(poster, `Poster image returned HTTP ${probe.status}`);
      } else {
        if (!/^image\/(?:jpeg|jpg|png|webp)\b/i.test(probe.contentType)) {
          fail(poster, `Poster invalid MIME type "${probe.contentType}"`);
        }
        if (probe.totalBytes <= 1024) {
          fail(poster, `Poster image too small (${probe.totalBytes} bytes <= 1 KB)`);
        }
      }
    });
  });

  await runCheck(ctx, "T1-F4-04", "F4", 1, async (fail) => {
    const vtts = new Set();
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      for (const v of entry?.videos?.videos || []) {
        for (const t of v.tracks) {
          if (t.kind === "captions" && t.src) vtts.add(t.src);
        }
      }
    }
    if (vtts.size === 0) {
      fail("/videos/", "No <track kind='captions'> files found on product pages");
      return;
    }
    await client.runPool([...vtts], async (vtt) => {
      const res = await client.getText(vtt);
      if (res.status !== 200) {
        fail(vtt, `Caption VTT returned HTTP ${res.status}`);
      } else {
        if (!/(?:text\/vtt|text\/plain)/i.test(res.contentType)) {
          fail(vtt, `Caption VTT unexpected Content-Type "${res.contentType}"`);
        }
        const clean = res.body.replace(/^\uFEFF/, "").trimStart();
        if (!clean.startsWith("WEBVTT")) {
          fail(vtt, "Caption track does not start with WEBVTT header");
        }
      }
    });
  });

  await runCheck(ctx, "T1-F4-05", "F4", 1, async (fail) => {
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) continue;
      const vidObjs = entry.parsed.jsonLdNodes.filter((n) => n["@type"] === "VideoObject");
      if (vidObjs.length === 0) {
        fail(route, "Product page missing VideoObject JSON-LD");
        continue;
      }
      for (const vo of vidObjs) {
        if (!vo.name || !vo.description || !vo.thumbnailUrl || !vo.uploadDate || (!vo.contentUrl && !vo.embedUrl)) {
          fail(route, "VideoObject JSON-LD missing required properties (name/description/thumbnailUrl/uploadDate/contentUrl)");
        } else if (!isIsoDateNotFuture(vo.uploadDate, todayIST)) {
          fail(route, `VideoObject uploadDate "${vo.uploadDate}" is invalid or future (> ${todayIST})`);
        }
        if (vo.contentUrl) {
          const asset = await client.probeMediaAsset(vo.contentUrl);
          if (!asset.ok) fail(route, `VideoObject contentUrl ${vo.contentUrl} returned HTTP ${asset.status}`);
        }
      }
    }
  });

  await runCheck(ctx, "T1-F4-06", "F4", 1, async (fail) => {
    if (landingPaths.length === 0) {
      fail("/sitemap.xml", "No landing pages discovered to verify embedded product videos");
      return;
    }
    const sampleByProduct = { mypentest: [], phishlens: [], endpointradar: [], myrecon: [] };
    for (const p of landingPaths) {
      const prod = landingProducts.get(p);
      if (prod && sampleByProduct[prod]) sampleByProduct[prod].push(p);
    }
    for (const [prod, routes] of Object.entries(sampleByProduct)) {
      if (routes.length === 0) continue;
      // Check up to 12 per product in Tier 1 smoke (Tier 3/4 checks all landing pages)
      for (const p of routes.slice(0, 12)) {
        const entry = pages.get(p);
        if (!entry || !entry.parsed || !entry.videos) continue;
        const matchingSrc = entry.videos.videos.some((v) =>
          v.sources.some((s) => s.src.includes(`/videos/${prod}/`))
        );
        if (!matchingSrc) {
          fail(p, `Landing page for ${prod} missing <video><source src="/videos/${prod}/...">`);
        }
        if (!entry.parsed.jsonLdNodes.some((n) => n["@type"] === "VideoObject")) {
          fail(p, `Landing page missing VideoObject JSON-LD`);
        }
      }
    }
    for (const r of ["/", "/mypentest"]) {
      const entry = pages.get(r);
      if (!entry || !entry.videos?.hasTutorialHowToUse || entry.videos.eagerYoutubeIframeCount > 0) {
        fail(r, `TutorialVideo contract broken on ${r} (missing id="how-to-use"/YouTube link or eager iframe found)`);
      }
    }
  });

  // =========================================================================
  // F5: Per-Tool Pricing, 7-Day Free Trials & All-Tools Bundle (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F5-01", "F5", 1, async (fail) => {
    const pricing = pages.get("/pricing");
    if (!pricing || pricing.res.status !== 200 || !pricing.parsed) {
      fail("/pricing", `/pricing must return HTTP 200 (got ${pricing?.res.status ?? 0})`);
      return;
    }
    const sig = pricing.pricing || extractPricingSignals(pricing.res.body, pricing.parsed);
    for (const [prod, present] of Object.entries(sig.mentionsProducts)) {
      if (!present) {
        fail("/pricing", `/pricing missing dedicated pricing coverage for ${prod}`);
      }
    }
    if (sig.scopedPrices.mypentest.length === 0 && sig.scopedPrices.phishlens.length === 0) {
      // Fallback check: at least multiple distinct price points displayed
      if (sig.inrMatches.length + sig.usdMatches.length < 4) {
        fail("/pricing", `/pricing does not render distinct per-tool pricing tiers`);
      }
    }
  });

  await runCheck(ctx, "T1-F5-02", "F5", 1, async (fail) => {
    for (const route of ["/pricing", ...CORE_PRODUCT_ROUTES]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, `Missing ${route} for 7-day free trial check`);
        continue;
      }
      const sig = entry.pricing || extractPricingSignals(entry.res.body, entry.parsed);
      if (!sig.hasTrial7Day) {
        fail(route, `${route} missing visible 7-day free trial offer/CTA`);
      }
    }
  });

  await runCheck(ctx, "T1-F5-03", "F5", 1, async (fail) => {
    for (const route of ["/pricing", "/products"]) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) {
        fail(route, `Missing ${route} for All-Tools Bundle check`);
        continue;
      }
      const sig = entry.pricing || extractPricingSignals(entry.res.body, entry.parsed);
      if (!sig.hasBundleMention) {
        fail(route, `${route} missing All-Tools Bundle showcase`);
      }
      if (!sig.hasTrial7Day) {
        fail(route, `${route} missing 7-day free trial mention alongside bundle`);
      }
      if (route === "/pricing" && !/\b(?:save|savings|discount|off)\b/i.test(entry.parsed.mainText)) {
        fail(route, `/pricing bundle section missing savings breakdown vs individual tools`);
      }
    }
  });

  await runCheck(ctx, "T1-F5-04", "F5", 1, async (fail) => {
    const [inRes, intlRes] = await Promise.all([
      client.getWithRegion("/pricing", "in", "query"),
      client.getWithRegion("/pricing", "intl", "query"),
    ]);
    if (inRes.status !== 200 || intlRes.status !== 200) {
      fail("/pricing", `Region pricing requests failed (in=${inRes.status}, intl=${intlRes.status})`);
      return;
    }
    const { extractPage } = require("../lib/dom-extract.cjs");
    const inParsed = extractPage(inRes.body, "/pricing", client.canonicalOrigin);
    const intlParsed = extractPage(intlRes.body, "/pricing", client.canonicalOrigin);
    const inSig = extractPricingSignals(inRes.body, inParsed);
    const intlSig = extractPricingSignals(intlRes.body, intlParsed);
    ctx.regionPricingCache = { inRes, intlRes, inParsed, intlParsed, inSig, intlSig };

    if (!inSig.hasInr) {
      fail("/pricing?region=in", "INR pricing (₹) missing when ?region=in");
    }
    if (!intlSig.hasUsd) {
      fail("/pricing?region=intl", `Expected USD pricing when ?region=intl (hasUsd=${intlSig.hasUsd})`);
    } else {
      const scopedBuckets = Object.entries(intlSig.scopedPrices || {});
      let resolvedScopedCards = 0;
      for (const [scopeKey, items] of scopedBuckets) {
        if (!items || items.length === 0) continue;
        resolvedScopedCards++;
        const entries = items.flatMap((it) => it.entries || []);
        const hasUsdInBucket = entries.some((e) => e.currency === "usd" && !e.isComparative);
        const primaryInrLeak = entries.some(
          (e) => e.currency === "inr" && !e.isComparative && !e.isSavingsOrStrike && !e.isOneTimeUnlock
        );
        if (!hasUsdInBucket || primaryInrLeak) {
          fail(
            "/pricing?region=intl",
            `Scoped pricing card "${scopeKey}" rendered INR instead of USD on ?region=intl (hasUsd=${hasUsdInBucket}, primaryInrLeak=${primaryInrLeak})`
          );
        }
      }
      if (resolvedScopedCards === 0 && intlSig.hasInr) {
        fail("/pricing?region=intl", "Expected USD pricing without INR leakage when ?region=intl");
      }
      if (intlSig.offers.length > 0 && !intlSig.offers.some((o) => String(o.priceCurrency).toUpperCase() === "USD")) {
        fail("/pricing?region=intl", "Offer JSON-LD missing USD currency entries on ?region=intl");
      }
    }
  });

  await runCheck(ctx, "T1-F5-05", "F5", 1, async (fail) => {
    const intlParsed = ctx.regionPricingCache?.intlParsed || pages.get("/pricing")?.parsed;
    if (!intlParsed) {
      fail("/pricing", "Missing /pricing parsed page for Offer JSON-LD check");
      return;
    }
    const sig = extractPricingSignals("", intlParsed);
    if (sig.offers.length < 4) {
      fail("/pricing", `Expected >= 4 Offer JSON-LD nodes covering tools & bundle, found ${sig.offers.length}`);
      return;
    }
    const allOfferText = sig.offers.map((o) => `${o.name} ${o.description}`).join(" ");
    for (const kw of ["MyPentest", "PhishLens", "EndpointRadar", "MyRecon", "Bundle"]) {
      if (!new RegExp(kw, "i").test(allOfferText)) {
        fail("/pricing", `Pricing Offer JSON-LD missing coverage for "${kw}"`);
      }
    }
    for (const o of sig.offers) {
      if (o.price === null || o.price === "" || !o.priceCurrency) {
        fail("/pricing", `Malformed Offer JSON-LD entry (${o.name}): missing price or priceCurrency`);
      }
    }
  });

  await runCheck(ctx, "T1-F5-06", "F5", 1, async (fail) => {
    const pricing = pages.get("/pricing");
    if (!pricing || !pricing.parsed) {
      fail("/pricing", "Missing /pricing page");
      return;
    }
    for (const kw of ["Free", "Plus", "Operator"]) {
      if (!new RegExp(`\\b${kw}\\b`, "i").test(pricing.parsed.mainText)) {
        fail("/pricing", `Existing MyPentest tier "${kw}" missing on /pricing`);
      }
    }
    const checkPaymentsPath = path.join(repoRoot, "scripts", "check-payments.cjs");
    if (!options.isSelfTest && fs.existsSync(checkPaymentsPath)) {
      const res = runCmd("node", [checkPaymentsPath], { cwd: repoRoot });
      if (res.status !== 0) {
        fail("scripts/check-payments.cjs", `check-payments.cjs failed (exit ${res.status}): ${res.stderr || res.stdout}`);
      }
    }
  });

  // =========================================================================
  // F6: Open-Source & Community Tooling (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F6-01", "F6", 1, async (fail) => {
    const sitemapSet = new Set(discovery.sitemapPaths);
    const siteMapTargets = graphs.fullGraph.get("/site-map") || new Set();
    for (const route of ["/open-source", "/community"]) {
      const entry = pages.get(route);
      if (!entry || entry.res.status !== 200 || !entry.parsed) {
        fail(route, `${route} must return HTTP 200 text/html (got ${entry?.res.status ?? 0})`);
        continue;
      }
      if (/noindex/i.test(entry.parsed.meta.robots || "") || /noindex/i.test(entry.res.xRobotsTag || "")) {
        fail(route, `${route} must not emit noindex`);
      }
      if (entry.parsed.mainSubstantiveWordCount < 300) {
        fail(route, `${route} substantive word count ${entry.parsed.mainSubstantiveWordCount} < 300`);
      }
      if (!entry.parsed.jsonLdNodes.some((n) => n["@type"] === "BreadcrumbList")) {
        fail(route, `${route} missing BreadcrumbList JSON-LD`);
      }
      if (!sitemapSet.has(route)) fail(route, `${route} missing from /sitemap.xml`);
      if (!siteMapTargets.has(route)) fail(route, `${route} missing from /site-map`);
    }
  });

  await runCheck(ctx, "T1-F6-02", "F6", 1, async (fail) => {
    const licPath = path.join(repoRoot, "LICENSE");
    const readmePath = path.join(repoRoot, "README.md");
    if (!fs.existsSync(licPath) || fs.statSync(licPath).size < 40) {
      fail("LICENSE", "Root LICENSE file missing or empty");
    } else {
      const lic = fs.readFileSync(licPath, "utf8");
      if (!/\b(?:MIT|Apache|BSD|GPL|ISC|Permission is hereby granted)\b/i.test(lic)) {
        fail("LICENSE", "Root LICENSE does not contain recognizable open-source license text");
      }
    }
    if (!fs.existsSync(readmePath)) {
      fail("README.md", "Root README.md missing");
    } else {
      const readme = fs.readFileSync(readmePath, "utf8");
      for (const kw of ["MyPentest", "PhishLens", "EndpointRadar", "MyRecon", "open-source"]) {
        if (!new RegExp(kw, "i").test(readme)) {
          fail("README.md", `Root README.md missing documentation for "${kw}"`);
        }
      }
    }
  });

  await runCheck(ctx, "T1-F6-03", "F6", 1, async (fail) => {
    const cli = discoverEndpointRadarCli(repoRoot);
    ctx.edrCli = cli;
    if (!cli.exists) {
      fail("open-source/endpointradar-edr", "Missing open-source/endpointradar-edr directory");
      return;
    }
    if (!cli.hasManifest) fail("open-source/endpointradar-edr", "Missing pyproject.toml or setup.py");
    if (!cli.hasReadme) fail("open-source/endpointradar-edr/README.md", "Missing README.md");
    if (!cli.hasLicense) fail("open-source/endpointradar-edr/LICENSE", "Missing LICENSE");
    if (!cli.hasSrcOrPkg) fail("open-source/endpointradar-edr", "Missing Python package source module");
    if (!cli.hasTests) fail("open-source/endpointradar-edr/tests", "Missing Python tests");
  });

  await runCheck(ctx, "T1-F6-04", "F6", 1, async (fail) => {
    const insp = getEdrCliInspection(ctx, repoRoot);
    if (!insp.ok) {
      fail("open-source/endpointradar-edr", insp.error || "Cannot run EndpointRadar EDR CLI");
      return;
    }
    const { cli, flags } = insp;
    const env = { PYTHONPATH: cli.pythonPath };
    const args = buildEdrScanArgs(cli, flags, cli.pkgRoot);

    const runRes = runPython(args, { cwd: cli.pkgRoot, env });
    ctx.edrCliSampleOut = runRes.stdout;
    if (runRes.status !== 0) {
      fail("open-source/endpointradar-edr", `EDR CLI sample run (${args.join(" ")}) exited ${runRes.status}: ${runRes.stderr || runRes.stdout}`);
      return;
    }
    try {
      const parsedJson = JSON.parse(runRes.stdout.trim());
      if (!parsedJson || typeof parsedJson !== "object") {
        fail("open-source/endpointradar-edr", "EDR CLI JSON output is not an object");
      }
    } catch (err) {
      fail("open-source/endpointradar-edr", `EDR CLI output is not valid JSON: ${err.message}`);
    }
  });

  await runCheck(ctx, "T1-F6-05", "F6", 1, async (fail) => {
    const comm = discoverCommunityTools(repoRoot);
    ctx.commTools = comm;
    if (!comm.exists) {
      fail("open-source/community-tools", "Missing open-source/community-tools directory");
      return;
    }
    if (!comm.hasReadme) fail("open-source/community-tools/README.md", "Missing README.md");
    if (!comm.hasLicense) fail("open-source/community-tools/LICENSE", "Missing LICENSE");
    const docAndSrcFiles = walkFiles(comm.dir, (f) => /\.(?:md|py|mjs|cjs|js)$/i.test(f));
    const combinedDocs = docAndSrcFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    for (const tool of ["PhishLens", "MyRecon", "MyPentest"]) {
      if (!new RegExp(tool, "i").test(combinedDocs)) {
        fail("open-source/community-tools", `Community tools missing ${tool} community edition coverage`);
      }
    }
    if (comm.pythonPackages.length === 0 && comm.nodePackages.length === 0) {
      fail("open-source/community-tools", "No runnable Python or Node packages discovered under open-source/community-tools");
      return;
    }
    for (const pkg of comm.pythonPackages) {
      if (!pkg.invokeModule) {
        fail(`open-source/community-tools/${pkg.name}`, `Python package ${pkg.name} missing runnable module entrypoint`);
        continue;
      }
      const helpRes = runPython(["-m", pkg.invokeModule, "--help"], {
        cwd: pkg.pkgRoot,
        env: { PYTHONPATH: pkg.pythonPath },
      });
      if (helpRes.status !== 0 || /Traceback \(most recent call last\)/i.test(helpRes.stderr + helpRes.stdout)) {
        fail(
          `open-source/community-tools/${pkg.name}`,
          `Community Python CLI (-m ${pkg.invokeModule} --help) failed: ${helpRes.stderr || helpRes.stdout}`
        );
      }
    }
    for (const npkg of comm.nodePackages) {
      if (npkg.entryScript && fs.existsSync(npkg.entryScript)) {
        const chk = runCmd(process.execPath, ["--check", npkg.entryScript], { cwd: npkg.pkgRoot });
        if (chk.status !== 0) {
          fail(
            `open-source/community-tools/${npkg.name}`,
            `Node CLI syntax check failed (${npkg.entryScript}): ${chk.stderr || chk.stdout}`
          );
        }
      }
    }
  });

  await runCheck(ctx, "T1-F6-06", "F6", 1, async (fail) => {
    const edr = ctx.edrCli || discoverEndpointRadarCli(repoRoot);
    const comm = ctx.commTools || discoverCommunityTools(repoRoot);
    const ossDir = path.join(repoRoot, "open-source");
    if (!fs.existsSync(ossDir)) {
      fail("open-source/", "Missing open-source/ directory for unit test execution");
      return;
    }
    const baseTmp = options.pytestBasetemp || null;
    if (edr.exists && edr.hasTests) {
      const edrRes = runPythonTests(
        edr.pkgRoot,
        [edr.pythonPath],
        baseTmp ? `${baseTmp}-edr` : null,
        edr.pkgRoot
      );
      if (edrRes.status !== 0) {
        fail(
          "open-source/endpointradar-edr",
          `EDR unit tests (${edrRes.runner}) failed:\n${edrRes.stdout}\n${edrRes.stderr}`
        );
      }
    } else {
      fail("open-source/endpointradar-edr", "Missing EndpointRadar EDR tests");
    }

    if (comm.exists) {
      let commSuitesRan = 0;
      for (let i = 0; i < comm.pythonPackages.length; i++) {
        const pkg = comm.pythonPackages[i];
        if (!pkg.hasTests) continue;
        commSuitesRan++;
        const pkgRes = runPythonTests(
          pkg.pkgRoot,
          [pkg.pythonPath],
          baseTmp ? `${baseTmp}-py-${i}` : null,
          pkg.pkgRoot
        );
        if (pkgRes.status !== 0) {
          fail(
            `open-source/community-tools/${pkg.name}`,
            `Python tests (${pkgRes.runner}) for ${pkg.name} failed:\n${pkgRes.stdout}\n${pkgRes.stderr}`
          );
        }
      }
      for (const npkg of comm.nodePackages) {
        if (!npkg.hasTests) continue;
        commSuitesRan++;
        const nRes = runNodePackageTests(npkg);
        if (nRes.status !== 0) {
          fail(
            `open-source/community-tools/${npkg.name}`,
            `Node tests (${nRes.runner}) for ${npkg.name} failed:\n${nRes.stdout}\n${nRes.stderr}`
          );
        }
      }
      if (commSuitesRan === 0) {
        fail("open-source/community-tools", "No unit test suites discovered under open-source/community-tools");
      }
    }
  });

  // =========================================================================
  // F7: Local-Only State, Security/Privacy & Automated Gates (6 tests)
  // =========================================================================
  await runCheck(ctx, "T1-F7-01", "F7", 1, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    for (const issue of r6.publishConfigIssues) {
      fail("package.json", issue);
    }
  });

  await runCheck(ctx, "T1-F7-02", "F7", 1, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    if (r6.forbiddenFiles.includes(".vercel")) {
      fail(".vercel", "Forbidden .vercel deployment link state detected");
    }
  });

  await runCheck(ctx, "T1-F7-03", "F7", 1, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    if (!r6.gitignoreHasRequiredExclusions) {
      fail(".gitignore", ".gitignore missing required private exclusions (/Recon-main/, *.xlsx, /clients/, /docs/security/, .env*)");
    }
    if (!r6.vercelignoreExcludesVideo) {
      fail(".vercelignore", ".vercelignore must exclude /video/");
    }
    for (const f of r6.forbiddenFiles) {
      if (f !== ".vercel") fail(f, `Forbidden publish/secret file present: ${f}`);
    }
    for (const hit of r6.secretHits) {
      fail(hit.file, `Potential live secret (${hit.pattern}) found in ${hit.file}`);
    }
  });

  await runCheck(ctx, "T1-F7-04", "F7", 1, async (fail) => {
    if (options.isSelfTest) return;
    const lintRes = runNpm(["run", "lint"], { cwd: repoRoot });
    if (lintRes.status !== 0) {
      fail("npm run lint", `npm run lint failed (exit ${lintRes.status}): ${lintRes.stderr || lintRes.stdout}`);
    }
    if (options.withBuild) {
      const buildRes = runNpm(["run", "build"], { cwd: repoRoot, timeoutMs: 240000 });
      if (buildRes.status !== 0) {
        fail("npm run build", `npm run build failed (exit ${buildRes.status}): ${buildRes.stderr || buildRes.stdout}`);
      }
    }
  });

  await runCheck(ctx, "T1-F7-05", "F7", 1, async (fail) => {
    if (options.isSelfTest) return;
    const gates = [
      { label: "npm run check:guides", run: () => runNpm(["run", "check:guides"], { cwd: repoRoot }) },
      { label: "scripts/check-assessments.cjs", run: () => runCmd("node", [path.join(repoRoot, "scripts", "check-assessments.cjs")], { cwd: repoRoot }) },
      { label: "scripts/check-payments.cjs", run: () => runCmd("node", [path.join(repoRoot, "scripts", "check-payments.cjs")], { cwd: repoRoot }) },
    ];
    for (const g of gates) {
      const res = g.run();
      if (res.status !== 0) {
        fail(g.label, `${g.label} exited ${res.status}: ${res.stderr || res.stdout}`);
      }
    }
  });

  await runCheck(ctx, "T1-F7-06", "F7", 1, async (fail) => {
    if (options.isSelfTest || !options.withSeo) return;
    const checkSeo = runCmd("node", [path.join(repoRoot, "scripts", "check-seo.cjs"), "--base", client.baseUrl.origin], { cwd: repoRoot });
    if (checkSeo.status !== 0) {
      fail("scripts/check-seo.cjs", `check-seo.cjs exited ${checkSeo.status}: ${checkSeo.stderr || checkSeo.stdout}`);
    }
    const e2eSeo = runCmd(
      "node",
      [path.join(repoRoot, "scripts", "e2e-seo", "run-all.cjs"), "--base", client.baseUrl.origin, "--today", todayIST],
      { cwd: repoRoot }
    );
    if (e2eSeo.status !== 0) {
      fail("scripts/e2e-seo/run-all.cjs", `e2e-seo exited ${e2eSeo.status}: ${e2eSeo.stderr || e2eSeo.stdout}`);
    }
  });
}

module.exports = {
  runTier1,
  runCheck,
  inspectCliHelpFlags,
  isIsoDateNotFuture,
};
