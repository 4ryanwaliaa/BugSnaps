"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  extractPage,
  extractNavAndFooter,
  extractPricingSignals,
  extractAdrViolations,
  STALE_NON_EDR_RE,
} = require("../lib/dom-extract.cjs");
const {
  CORE_PRODUCT_ROUTES,
  parseLlmsTxt,
} = require("../lib/discovery.cjs");
const {
  discoverEndpointRadarCli,
  discoverCommunityTools,
  runCmd,
} = require("../lib/cli-runner.cjs");
const { runCheck } = require("./tier1-smoke-contracts.cjs");

async function runTier3(ctx) {
  const { client, discovery, pages, landingPaths, landingProducts, graphs, repoRoot, options } = ctx;

  // T3-01 (F1 + F4): Homepage -> 4 Product Pages -> Local Video Playback Asset & VideoObject parity
  await runCheck(ctx, "T3-01", "F1+F4", 3, async (fail) => {
    const home = pages.get("/");
    if (!home || !home.parsed) {
      fail("/", "Homepage unavailable");
      return;
    }
    const homeNav = home.navFooter || extractNavAndFooter(home.res.body, client.canonicalOrigin);
    for (const route of CORE_PRODUCT_ROUTES) {
      if (!homeNav.mainPaths.has(route)) {
        fail("/", `Homepage missing link to ${route}`);
        continue;
      }
      const entry = pages.get(route);
      if (!entry || !entry.parsed || !entry.videos) {
        fail(route, `Product page ${route} failed to load/parse`);
        continue;
      }
      const localVid = entry.videos.videos.find((v) => v.sources.some((s) => s.src.startsWith("/videos/")));
      if (!localVid) {
        fail(route, `Product page ${route} missing local <video>`);
        continue;
      }
      const mp4Src = localVid.sources.find((s) => s.src.startsWith("/videos/"))?.src;
      const mp4Probe = await client.probeMediaAsset(mp4Src);
      if (!mp4Probe.ok) fail(mp4Src, `Product video ${mp4Src} returned HTTP ${mp4Probe.status}`);
      if (localVid.poster) {
        const posterProbe = await client.probeMediaAsset(localVid.poster);
        if (!posterProbe.ok) fail(localVid.poster, `Poster ${localVid.poster} returned HTTP ${posterProbe.status}`);
      } else {
        fail(route, "Product <video> missing poster");
      }
      const vttTrack = localVid.tracks.find((t) => t.kind === "captions" && t.src);
      if (!vttTrack) {
        fail(route, "Product <video> missing captions <track>");
      } else {
        const vttRes = await client.getText(vttTrack.src);
        if (vttRes.status !== 200 || !vttRes.body.replace(/^\uFEFF/, "").trimStart().startsWith("WEBVTT")) {
          fail(vttTrack.src, `Caption track ${vttTrack.src} invalid or returned HTTP ${vttRes.status}`);
        }
      }
      const vo = entry.parsed.jsonLdNodes.find((n) => n["@type"] === "VideoObject");
      if (!vo || !vo.contentUrl || !vo.contentUrl.includes(mp4Src)) {
        fail(route, `VideoObject.contentUrl ("${vo?.contentUrl || ""}") does not match <video> source "${mp4Src}"`);
      }
    }
  });

  // T3-02 (F1 + F5): Product Page -> Per-Tool Pricing -> Region Toggle
  await runCheck(ctx, "T3-02", "F1+F5", 3, async (fail) => {
    for (const route of CORE_PRODUCT_ROUTES) {
      const entry = pages.get(route);
      if (!entry || !entry.parsed) continue;
      const nf = entry.navFooter || extractNavAndFooter(entry.res.body, client.canonicalOrigin);
      if (!nf.mainPaths.has("/pricing") && !nf.navPaths.has("/pricing")) {
        fail(route, `${route} missing link to /pricing`);
      }
      const [inRes, intlRes] = await Promise.all([
        client.getWithRegion(route, "in", "query"),
        client.getWithRegion(route, "intl", "query"),
      ]);
      const inSig = extractPricingSignals(inRes.body, extractPage(inRes.body, route, client.canonicalOrigin));
      const intlSig = extractPricingSignals(intlRes.body, extractPage(intlRes.body, route, client.canonicalOrigin));
      if (!inSig.hasTrial7Day || !intlSig.hasTrial7Day) {
        fail(route, `${route} missing 7-day free trial across region toggle`);
      }
      if (!inSig.hasInr) fail(`${route}?region=in`, `Missing INR pricing on ${route}?region=in`);
      if (!intlSig.hasUsd) fail(`${route}?region=intl`, `Missing USD pricing on ${route}?region=intl`);
    }
  });

  // T3-03 (F2 + F4 + F5): EndpointRadar EDR Full Funnel
  await runCheck(ctx, "T3-03", "F2+F4+F5", 3, async (fail) => {
    const edr = pages.get("/endpointradar");
    if (!edr || !edr.parsed) {
      fail("/endpointradar", "Missing /endpointradar");
      return;
    }
    if (extractAdrViolations(edr.parsed).length > 0 || STALE_NON_EDR_RE.test(edr.parsed.mainText)) {
      fail("/endpointradar", "EndpointRadar page failed EDR-only / zero-ADR compliance");
    }
    if (!/\bEDR\b/.test(edr.parsed.mainText)) {
      fail("/endpointradar", "EndpointRadar missing explicit EDR positioning");
    }
    const hasEdrVideo = edr.videos?.videos.some((v) =>
      v.sources.some((s) => s.src.includes("/videos/endpointradar/"))
    );
    if (!hasEdrVideo) fail("/endpointradar", "Missing EndpointRadar local <video>");
    const sig = edr.pricing || extractPricingSignals(edr.res.body, edr.parsed);
    if (!sig.hasTrial7Day) fail("/endpointradar", "Missing EndpointRadar 7-day free trial");
    const nf = edr.navFooter || extractNavAndFooter(edr.res.body, client.canonicalOrigin);
    if (!nf.mainPaths.has("/open-source") && !nf.footerPaths.has("/open-source")) {
      fail("/endpointradar", "/endpointradar missing link to /open-source for EDR OSS package");
    }
  });

  // T3-04 (F3 + F4): SEO Landing Pages <-> Matching Product Videos
  await runCheck(ctx, "T3-04", "F3+F4", 3, async (fail) => {
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed || !entry.videos) continue;
      const prod = landingProducts.get(p);
      if (!prod || prod === "unknown") {
        fail(p, "Unable to associate landing page with one of the 4 products");
        continue;
      }
      const hasMatchingVideo = entry.videos.videos.some((v) =>
        v.sources.some((s) => s.src.includes(`/videos/${prod}/`))
      );
      if (!hasMatchingVideo) {
        fail(p, `Landing page classified as "${prod}" does not embed /videos/${prod}/... video`);
      }
      const vo = entry.parsed.jsonLdNodes.find((n) => n["@type"] === "VideoObject");
      if (!vo || (vo.contentUrl && !vo.contentUrl.includes(`/videos/${prod}/`))) {
        fail(p, `Landing page VideoObject missing or mismatched for "${prod}"`);
      }
    }
  });

  // T3-05 (F3 + F5): SEO Landing Pages <-> Per-Tool Pricing, 7-Day Trial & Bundle
  await runCheck(ctx, "T3-05", "F3+F5", 3, async (fail) => {
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      const sig = entry.pricing || extractPricingSignals(entry.res.body, entry.parsed);
      const nf = entry.navFooter || extractNavAndFooter(entry.res.body, client.canonicalOrigin);
      if (!sig.hasTrial7Day) {
        fail(p, "Landing page missing 7-day free trial CTA");
      }
      if (!sig.hasInr && !sig.hasUsd) {
        fail(p, "Landing page missing per-tool pricing visibility");
      }
      if (!nf.mainPaths.has("/pricing") && !nf.footerPaths.has("/pricing")) {
        fail(p, "Landing page missing link to /pricing");
      }
    }
  });

  // T3-06 (F3 + F1 + F7): sitemap.xml <-> /site-map <-> Hub BFS Reachability
  await runCheck(ctx, "T3-06", "F3+F1+F7", 3, async (fail) => {
    const siteMapTargets = graphs.fullGraph.get("/site-map") || new Set();
    const targets = [...new Set([...landingPaths, "/open-source", "/community"])];
    for (const p of targets) {
      if (!siteMapTargets.has(p)) fail(p, `${p} missing from /site-map`);
      const fd = graphs.fullDepths.get(p);
      const ed = graphs.editorialDepths.get(p);
      if (fd === undefined || fd > 3) fail(p, `fullGraph depth ${fd ?? "unreachable"} > 3`);
      if (ed === undefined || ed > 3) fail(p, `editorialGraph depth ${ed ?? "unreachable"} > 3`);
    }
    for (const hub of ["/products", "/pricing", "/mypentest", "/open-source", "/community"]) {
      if (!new Set(discovery.sitemapPaths).has(hub)) continue;
      const d = graphs.editorialDepths.get(hub);
      if (d === undefined || d > 2) fail(hub, `Core hub ${hub} editorial depth ${d ?? "unreachable"} > 2`);
    }
  });

  // T3-07 (F6 + F2 + F1): /open-source <-> /endpointradar <-> Local EDR Package Parity
  await runCheck(ctx, "T3-07", "F6+F2+F1", 3, async (fail) => {
    const oss = pages.get("/open-source");
    if (!oss || !oss.parsed) {
      fail("/open-source", "Missing /open-source page");
      return;
    }
    const nf = oss.navFooter || extractNavAndFooter(oss.res.body, client.canonicalOrigin);
    if (!nf.mainPaths.has("/endpointradar")) {
      fail("/open-source", "/open-source <main> missing link to /endpointradar");
    }
    if (!/\bEndpointRadar\b/i.test(oss.parsed.mainText) || !/\bEDR\b/.test(oss.parsed.mainText)) {
      fail("/open-source", "/open-source must document EndpointRadar EDR");
    }
    const edr = ctx.edrCli || discoverEndpointRadarCli(repoRoot);
    if (!edr.exists || !edr.hasLicense || !edr.hasReadme) {
      fail("open-source/endpointradar-edr", "Local EndpointRadar EDR package missing README.md or LICENSE");
    } else {
      const rootLic = fs.existsSync(path.join(repoRoot, "LICENSE"))
        ? fs.readFileSync(path.join(repoRoot, "LICENSE"), "utf8").trim()
        : "";
      const edrLic = fs.readFileSync(path.join(edr.pkgRoot, "LICENSE"), "utf8").trim();
      if (!rootLic || !edrLic) {
        fail("open-source/endpointradar-edr/LICENSE", "Root or EDR LICENSE is empty");
      }
    }
  });

  // T3-08 (F6 + F5): /community <-> Free/Trial Tiers Consistency
  await runCheck(ctx, "T3-08", "F6+F5", 3, async (fail) => {
    const comm = pages.get("/community");
    if (!comm || !comm.parsed) {
      fail("/community", "Missing /community page");
      return;
    }
    const nf = comm.navFooter || extractNavAndFooter(comm.res.body, client.canonicalOrigin);
    if (!nf.mainPaths.has("/pricing") && !nf.footerPaths.has("/pricing")) {
      fail("/community", "/community missing link to /pricing");
    }
    if (!nf.mainPaths.has("/open-source")) {
      fail("/community", "/community <main> missing link to /open-source");
    }
    const commTools = ctx.commTools || discoverCommunityTools(repoRoot);
    if (!commTools.exists || !commTools.hasReadme) {
      fail("open-source/community-tools", "Local community-tools directory/README missing");
    }
    if (!/\b(?:community|open[- ]source)\b/i.test(comm.parsed.mainText)) {
      fail("/community", "/community missing community/open-source edition descriptions");
    }
  });

  // T3-09 (F3 + F2): All 100-200+ Landing Pages Zero ADR & Consistent EDR Naming
  await runCheck(ctx, "T3-09", "F3+F2", 3, async (fail) => {
    for (const p of landingPaths) {
      const entry = pages.get(p);
      if (!entry || !entry.parsed) continue;
      for (const hit of extractAdrViolations(entry.parsed)) {
        fail(p, `ADR reference in ${hit.location}: "${hit.snippet}"`);
      }
      if (landingProducts.get(p) === "endpointradar") {
        if (!/\b(?:EDR|Endpoint Detection and Response)\b/i.test(entry.parsed.mainText)) {
          fail(p, "EndpointRadar landing page missing EDR positioning");
        }
        if (STALE_NON_EDR_RE.test(entry.parsed.mainText)) {
          fail(p, "EndpointRadar landing page contains stale 'not an EDR' text");
        }
      }
    }
  });

  // T3-10 (F1 + F6 + F7): Navbar + Footer + llms.txt Cross-Discovery
  await runCheck(ctx, "T3-10", "F1+F6+F7", 3, async (fail) => {
    const home = pages.get("/");
    if (!home || !home.parsed) {
      fail("/", "Homepage missing");
      return;
    }
    const nf = home.navFooter || extractNavAndFooter(home.res.body, client.canonicalOrigin);
    const navAndFooter = new Set([...nf.headerPaths, ...nf.navPaths, ...nf.footerPaths]);
    for (const req of [...CORE_PRODUCT_ROUTES, "/products", "/pricing", "/open-source", "/community"]) {
      if (!navAndFooter.has(req)) {
        fail("/", `Navbar + Footer combined missing link to ${req}`);
      }
    }
    const parsedLlms = parseLlmsTxt(discovery.llmsRes.body || "");
    const sitemapSet = new Set(discovery.sitemapPaths);
    for (const link of parsedLlms.links) {
      try {
        const pathname = new URL(link.url).pathname.replace(/\/+$/, "") || "/";
        if (!sitemapSet.has(pathname)) {
          fail("/llms.txt", `llms.txt URL ${link.url} absent from sitemap.xml`);
        }
        const pageEntry = pages.get(pathname);
        if (pageEntry && pageEntry.res.status !== 200) {
          fail("/llms.txt", `llms.txt URL ${pathname} returned HTTP ${pageEntry.res.status}`);
        }
      } catch {
        fail("/llms.txt", `Malformed URL in llms.txt: ${link.url}`);
      }
    }
  });

  // T3-11 (F5 + F7): All-Tools Bundle vs MyPentest Payment Regression
  await runCheck(ctx, "T3-11", "F5+F7", 3, async (fail) => {
    const pricing = pages.get("/pricing");
    if (!pricing || !pricing.parsed) {
      fail("/pricing", "Missing /pricing");
      return;
    }
    const sig = pricing.pricing || extractPricingSignals(pricing.res.body, pricing.parsed);
    if (!sig.hasBundleMention || !sig.hasTrial7Day) {
      fail("/pricing", "/pricing missing All-Tools Bundle or 7-day trial");
    }
    for (const tier of ["Free", "Plus", "Operator"]) {
      if (!new RegExp(`\\b${tier}\\b`, "i").test(pricing.parsed.mainText)) {
        fail("/pricing", `MyPentest tier "${tier}" missing from /pricing`);
      }
    }
    const checkPaymentsPath = path.join(repoRoot, "scripts", "check-payments.cjs");
    if (!options.isSelfTest && fs.existsSync(checkPaymentsPath)) {
      const res = runCmd("node", [checkPaymentsPath], { cwd: repoRoot });
      if (res.status !== 0) {
        fail("scripts/check-payments.cjs", `check-payments.cjs regression failure: ${res.stderr || res.stdout}`);
      }
    }
  });

  // T3-12 (F4 + F7): TutorialVideo + LocalProductVideo Coexistence
  await runCheck(ctx, "T3-12", "F4+F7", 3, async (fail) => {
    for (const route of ["/", "/mypentest"]) {
      const entry = pages.get(route);
      if (!entry || !entry.videos) {
        fail(route, `Missing ${route}`);
        continue;
      }
      if (!entry.videos.hasTutorialHowToUse) {
        fail(route, `Missing TutorialVideo (id="how-to-use" + YouTube URL) on ${route}`);
      }
      if (entry.videos.eagerYoutubeIframeCount > 0) {
        fail(route, `Found eager YouTube iframe on ${route}`);
      }
      if (route === "/mypentest") {
        const hasLocal = entry.videos.videos.some((v) => v.sources.some((s) => s.src.startsWith("/videos/")));
        if (!hasLocal) fail(route, `/mypentest missing new local HTML5 <video> alongside TutorialVideo`);
      }
    }
  });
}

module.exports = {
  runTier3,
};
