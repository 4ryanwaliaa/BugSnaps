"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  extractPage,
  extractNavAndFooter,
  extractPricingSignals,
  extractAdrViolations,
  STALE_NON_EDR_RE,
  normalizeForParity,
} = require("../lib/dom-extract.cjs");
const {
  CORE_PRODUCT_ROUTES,
  PRIVATE_ROUTES,
  parseRobotsTxt,
  parseLlmsTxt,
} = require("../lib/discovery.cjs");
const {
  discoverEndpointRadarCli,
  discoverCommunityTools,
  getEdrCliInspection,
  buildEdrScanArgs,
  runPython,
  runPythonTests,
  runNodePackageTests,
  auditRepoR6,
  runNpm,
  runCmd,
} = require("../lib/cli-runner.cjs");
const { runCheck } = require("./tier1-smoke-contracts.cjs");

async function runTier4(ctx) {
  const { client, discovery, pages, landingPaths, landingProducts, graphs, repoRoot, options, todayIST } = ctx;

  // T4-01: Organic Searcher Discovers MyPentest via Landing Page -> Video -> 7-Day Trial / Pricing
  await runCheck(ctx, "T4-01", "F1+F3+F4+F5", 4, async (fail) => {
    const mpLanding = landingPaths.find((p) => landingProducts.get(p) === "mypentest");
    if (!mpLanding) {
      fail("/sitemap.xml", "Journey T4-01 blocked: no MyPentest landing page found in sitemap");
      return;
    }
    const landingEntry = pages.get(mpLanding);
    if (!landingEntry || landingEntry.res.status !== 200 || !landingEntry.parsed) {
      fail(mpLanding, "MyPentest landing page failed HTTP 200");
      return;
    }
    if (landingEntry.parsed.mainSubstantiveWordCount < 300) {
      fail(mpLanding, `Thin MyPentest landing page (${landingEntry.parsed.mainSubstantiveWordCount} words)`);
    }
    if (!landingEntry.parsed.jsonLdNodes.some((n) => n["@type"] === "BreadcrumbList")) {
      fail(mpLanding, "Missing BreadcrumbList JSON-LD");
    }
    if (!landingEntry.parsed.jsonLdNodes.some((n) => n["@type"] === "FAQPage")) {
      fail(mpLanding, "Missing FAQPage JSON-LD");
    }
    const vid = landingEntry.videos?.videos.find((v) => v.sources.some((s) => s.src.includes("/videos/mypentest/")));
    if (!vid) {
      fail(mpLanding, "MyPentest landing page missing /videos/mypentest/ <video>");
    } else {
      const mp4 = vid.sources.find((s) => s.src.includes("/videos/mypentest/"))?.src;
      const probe = await client.probeMediaAsset(mp4);
      if (!probe.ok) fail(mp4, `MyPentest video asset failed (${probe.status})`);
      const vtt = vid.tracks.find((t) => t.kind === "captions" && t.src);
      if (vtt) {
        const vttRes = await client.getText(vtt.src);
        if (vttRes.status !== 200 || !vttRes.body.replace(/^\uFEFF/, "").trimStart().startsWith("WEBVTT")) {
          fail(vtt.src, "MyPentest landing caption VTT invalid");
        }
      }
    }
    const landingNf = landingEntry.navFooter || extractNavAndFooter(landingEntry.res.body, client.canonicalOrigin);
    if (!landingNf.mainPaths.has("/mypentest") && !landingNf.navPaths.has("/mypentest")) {
      fail(mpLanding, "MyPentest landing page does not link to /mypentest");
    }
    const mpEntry = pages.get("/mypentest");
    if (!mpEntry || mpEntry.res.status !== 200) {
      fail("/mypentest", "/mypentest unreachable");
      return;
    }
    const intlRes = await client.getWithRegion("/pricing", "intl", "query");
    const intlSig = extractPricingSignals(intlRes.body, extractPage(intlRes.body, "/pricing", client.canonicalOrigin));
    if (!intlSig.hasUsd || !intlSig.hasTrial7Day || !intlSig.hasBundleMention || !intlSig.mentionsProducts.mypentest) {
      fail("/pricing?region=intl", "MyPentest USD pricing, 7-day trial, or All-Tools Bundle missing");
    }
  });

  // T4-02: Security Engineer Evaluates EndpointRadar EDR -> Video -> /open-source -> Local Python EDR CLI
  await runCheck(ctx, "T4-02", "F1+F2+F4+F6", 4, async (fail) => {
    const home = pages.get("/");
    const homeNf = home?.navFooter || (home ? extractNavAndFooter(home.res.body, client.canonicalOrigin) : null);
    if (!homeNf || !homeNf.mainPaths.has("/endpointradar")) {
      fail("/", "Homepage missing link to /endpointradar");
    }
    const edrPage = pages.get("/endpointradar");
    if (!edrPage || edrPage.res.status !== 200 || !edrPage.parsed) {
      fail("/endpointradar", "/endpointradar unavailable");
      return;
    }
    if (extractAdrViolations(edrPage.parsed).length > 0 || STALE_NON_EDR_RE.test(edrPage.parsed.mainText)) {
      fail("/endpointradar", "/endpointradar failed EDR / zero-ADR audit");
    }
    const edrVid = edrPage.videos?.videos.find((v) => v.sources.some((s) => s.src.includes("/videos/endpointradar/")));
    if (!edrVid) {
      fail("/endpointradar", "Missing EndpointRadar <video>");
    } else {
      const mp4 = edrVid.sources.find((s) => s.src.includes("/videos/endpointradar/"))?.src;
      const probe = await client.probeMediaAsset(mp4);
      if (!probe.ok) fail(mp4, `EndpointRadar video asset failed (${probe.status})`);
    }
    const ossPage = pages.get("/open-source");
    if (!ossPage || ossPage.res.status !== 200) {
      fail("/open-source", "/open-source unavailable");
    }
    const insp = getEdrCliInspection(ctx, repoRoot);
    if (!insp.ok || !insp.cli?.exists || !insp.cli?.invokeModule) {
      fail("open-source/endpointradar-edr", insp.error || "Local EndpointRadar EDR package missing");
      return;
    }
    const { cli, flags } = insp;
    const args = buildEdrScanArgs(cli, flags, cli.pkgRoot);
    const scanRes = runPython(args, { cwd: cli.pkgRoot, env: { PYTHONPATH: cli.pythonPath } });
    if (scanRes.status !== 0) {
      fail("open-source/endpointradar-edr", `EDR CLI scan failed: ${scanRes.stderr || scanRes.stdout}`);
    } else {
      try {
        JSON.parse(scanRes.stdout.trim());
      } catch {
        fail("open-source/endpointradar-edr", "EDR CLI scan did not emit valid JSON");
      }
    }
    const baseTmp = options.pytestBasetemp ? `${options.pytestBasetemp}-t4-edr` : null;
    const tests = runPythonTests(cli.pkgRoot, [cli.pythonPath], baseTmp, cli.pkgRoot);
    if (tests.status !== 0) {
      fail("open-source/endpointradar-edr", `EDR tests (${tests.runner}) failed: ${tests.stdout}\n${tests.stderr}`);
    }
  });

  // T4-03: SOC Analyst Evaluates PhishLens & Community Tooling
  await runCheck(ctx, "T4-03", "F1+F4+F5+F6+F7", 4, async (fail) => {
    const prod = pages.get("/products");
    const prodNf = prod?.navFooter || (prod ? extractNavAndFooter(prod.res.body, client.canonicalOrigin) : null);
    if (!prodNf || !prodNf.mainPaths.has("/phishing-detector")) {
      fail("/products", "/products missing link to /phishing-detector");
    }
    const phish = pages.get("/phishing-detector");
    if (!phish || phish.res.status !== 200 || !phish.parsed) {
      fail("/phishing-detector", "/phishing-detector unavailable");
      return;
    }
    const vid = phish.videos?.videos.find((v) => v.sources.some((s) => s.src.includes("/videos/phishlens/")));
    if (!vid) {
      fail("/phishing-detector", "Missing PhishLens local <video>");
    } else {
      const mp4 = vid.sources.find((s) => s.src.includes("/videos/phishlens/"))?.src;
      const probe = await client.probeMediaAsset(mp4);
      if (!probe.ok) fail(mp4, `PhishLens video failed (${probe.status})`);
    }
    const phishSig = phish.pricing || extractPricingSignals(phish.res.body, phish.parsed);
    if (!phishSig.hasTrial7Day) fail("/phishing-detector", "Missing PhishLens 7-day trial");
    const commPage = pages.get("/community");
    const ossPage = pages.get("/open-source");
    if (!commPage || commPage.res.status !== 200 || !ossPage || ossPage.res.status !== 200) {
      fail("/community", "/community or /open-source unavailable");
    }
    const comm = ctx.commTools || discoverCommunityTools(repoRoot);
    if (!comm.exists) {
      fail("open-source/community-tools", "Missing open-source/community-tools");
    } else {
      let commSuitesRan = 0;
      const baseTmp = options.pytestBasetemp || null;
      for (let i = 0; i < comm.pythonPackages.length; i++) {
        const pkg = comm.pythonPackages[i];
        if (!pkg.hasTests) continue;
        commSuitesRan++;
        const testRes = runPythonTests(
          pkg.pkgRoot,
          [pkg.pythonPath],
          baseTmp ? `${baseTmp}-t4-py-${i}` : null,
          pkg.pkgRoot
        );
        if (testRes.status !== 0) {
          fail(
            `open-source/community-tools/${pkg.name}`,
            `Community Python tests (${testRes.runner}) for ${pkg.name} failed: ${testRes.stdout}\n${testRes.stderr}`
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
            `Community Node tests (${nRes.runner}) for ${npkg.name} failed: ${nRes.stdout}\n${nRes.stderr}`
          );
        }
      }
      if (commSuitesRan === 0) {
        fail("open-source/community-tools", "No unit test suites discovered under open-source/community-tools");
      }
    }
    const teamRes = await client.getText("/phishing-detector/team");
    const teamParsed = extractPage(teamRes.body, "/phishing-detector/team", client.canonicalOrigin);
    if (teamRes.status !== 200 || !/noindex/i.test(teamRes.xRobotsTag || "") || !/noindex/i.test(teamParsed.meta.robots || "")) {
      fail("/phishing-detector/team", "/phishing-detector/team must return 200 with dual noindex");
    }
  });

  // T4-04: OSINT Researcher Explores MyRecon Across Landing Cluster, Video & INR Pricing
  await runCheck(ctx, "T4-04", "F1+F3+F4+F5", 4, async (fail) => {
    const myreconLanding = landingPaths.find((p) => landingProducts.get(p) === "myrecon");
    if (!myreconLanding) {
      fail("/site-map", "Journey T4-04 blocked: no MyRecon landing page found");
      return;
    }
    const siteMapTargets = graphs.fullGraph.get("/site-map") || new Set();
    if (!siteMapTargets.has(myreconLanding)) {
      fail("/site-map", `/site-map missing ${myreconLanding}`);
    }
    const land = pages.get(myreconLanding);
    if (!land || !land.parsed || land.parsed.mainSubstantiveWordCount < 300 || !land.parsed.breadcrumbs) {
      fail(myreconLanding, "MyRecon landing page missing >= 300 words or breadcrumbs");
    }
    const vid = land?.videos?.videos.find((v) => v.sources.some((s) => s.src.includes("/videos/myrecon/")));
    if (!vid) {
      fail(myreconLanding, "MyRecon landing page missing /videos/myrecon/ <video>");
    } else {
      const mp4 = vid.sources.find((s) => s.src.includes("/videos/myrecon/"))?.src;
      const probe = await client.probeMediaAsset(mp4);
      if (!probe.ok) fail(mp4, `MyRecon video asset failed (${probe.status})`);
    }
    const myreconPage = pages.get("/myrecon");
    if (!myreconPage || myreconPage.res.status !== 200) {
      fail("/myrecon", "/myrecon unavailable");
    }
    const inRes = await client.getWithRegion("/pricing", "in", "query");
    const inSig = extractPricingSignals(inRes.body, extractPage(inRes.body, "/pricing", client.canonicalOrigin));
    if (!inSig.hasInr || !inSig.mentionsProducts.myrecon || !inSig.hasBundleMention || !inSig.hasTrial7Day) {
      fail("/pricing?region=in", "INR MyRecon / All-Tools Bundle / 7-day trial missing");
    }
  });

  // T4-05: Buyer Compares Individual Tools vs All-Tools Bundle Across Regions
  await runCheck(ctx, "T4-05", "F5+F7", 4, async (fail) => {
    const [inRes, intlRes] = await Promise.all([
      client.getWithRegion("/pricing", "in", "query"),
      client.getWithRegion("/pricing", "intl", "query"),
    ]);
    const inParsed = extractPage(inRes.body, "/pricing", client.canonicalOrigin);
    const intlParsed = extractPage(intlRes.body, "/pricing", client.canonicalOrigin);
    const inSig = extractPricingSignals(inRes.body, inParsed);
    const intlSig = extractPricingSignals(intlRes.body, intlParsed);

    if (!inSig.hasInr || !intlSig.hasUsd || inSig.hasNaNOrUndefined || intlSig.hasNaNOrUndefined) {
      fail("/pricing", "Region pricing comparison failed (currency or NaN/undefined)");
    }
    if (intlSig.offers.length < 4) {
      fail("/pricing?region=intl", `Expected >= 4 JSON-LD Offer nodes, found ${intlSig.offers.length}`);
    }
    // FAQPage parity on /pricing
    const faqSchema = intlParsed.jsonLdNodes.find((n) => n["@type"] === "FAQPage");
    if (faqSchema && Array.isArray(faqSchema.mainEntity)) {
      const mainNorm = normalizeForParity(intlParsed.mainText);
      for (const q of faqSchema.mainEntity) {
        if (q.name && !mainNorm.includes(normalizeForParity(q.name))) {
          fail("/pricing", `Pricing FAQPage question not visible in <main>: "${q.name}"`);
        }
      }
    }
    const checkPaymentsPath = path.join(repoRoot, "scripts", "check-payments.cjs");
    if (!options.isSelfTest && fs.existsSync(checkPaymentsPath)) {
      const res = runCmd("node", [checkPaymentsPath], { cwd: repoRoot });
      if (res.status !== 0) {
        fail("scripts/check-payments.cjs", `check-payments.cjs failed: ${res.stderr || res.stdout}`);
      }
    }
  });

  // T4-06: Crawler & AI Agent Full-Site Discovery Audit
  await runCheck(ctx, "T4-06", "F1+F3+F4+F7", 4, async (fail) => {
    const { robotsRes, sitemapRes, llmsRes, sitemapPaths } = discovery;
    if (robotsRes.status !== 200 || sitemapRes.status !== 200 || llmsRes.status !== 200) {
      fail("/robots.txt", `Core discovery failure (robots=${robotsRes.status}, sitemap=${sitemapRes.status}, llms=${llmsRes.status})`);
    }
    const parsedRobots = parseRobotsTxt(robotsRes.body || "");
    if (!parsedRobots.sitemaps.includes("https://bugsnaps.in/sitemap.xml")) {
      fail("/robots.txt", "robots.txt missing canonical Sitemap URL");
    }
    const parsedLlms = parseLlmsTxt(llmsRes.body || "");
    if (parsedLlms.links.length === 0) fail("/llms.txt", "llms.txt contains 0 markdown links");
    if (landingPaths.length < 100) {
      fail("/sitemap.xml", `Only ${landingPaths.length} landing pages in sitemap (< 100)`);
    }
    for (const p of sitemapPaths) {
      const entry = pages.get(p);
      if (!entry || entry.res.status !== 200 || !entry.parsed) {
        fail(p, `Sitemap page ${p} returned ${entry?.res.status ?? 0}`);
        continue;
      }
      if (/noindex/i.test(entry.parsed.meta.robots || "") || /noindex/i.test(entry.res.xRobotsTag || "")) {
        fail(p, `Indexed sitemap route ${p} leaks noindex`);
      }
    }
    for (const priv of PRIVATE_ROUTES) {
      const res = await client.getText(priv);
      const parsed = extractPage(res.body, priv, client.canonicalOrigin);
      if (res.status !== 200 || !/noindex/i.test(res.xRobotsTag || "") || !/noindex/i.test(parsed.meta.robots || "")) {
        fail(priv, `Private route ${priv} failed dual noindex check`);
      }
    }
    const notFound = await client.getText("/unknown-e2e-crawl-probe-404");
    if (notFound.status !== 404) {
      fail("/unknown-e2e-crawl-probe-404", `Unknown slug returned ${notFound.status} instead of 404`);
    }
  });

  // T4-07: Full Local Release & Compliance Gate Execution (R6)
  await runCheck(ctx, "T4-07", "F2+F6+F7", 4, async (fail) => {
    const r6 = ctx.r6Audit || (ctx.r6Audit = auditRepoR6(repoRoot));
    for (const issue of r6.publishConfigIssues) fail("package.json", issue);
    for (const f of r6.forbiddenFiles) fail(f, `Forbidden publish/deploy file: ${f}`);
    for (const hit of r6.secretHits) fail(hit.file, `Secret leak (${hit.pattern}) in ${hit.file}`);
    if (!r6.gitignoreHasRequiredExclusions) fail(".gitignore", "Missing required .gitignore exclusions");
    if (!r6.vercelignoreExcludesVideo) fail(".vercelignore", ".vercelignore must exclude /video/");
    if (!r6.hasRootLicense || !r6.hasRootReadme) fail("LICENSE", "Missing root LICENSE or README.md");

    if (options.isSelfTest) return;

    const gates = [
      { label: "npm run lint", run: () => runNpm(["run", "lint"], { cwd: repoRoot }) },
      { label: "npm run check:guides", run: () => runNpm(["run", "check:guides"], { cwd: repoRoot }) },
      { label: "scripts/check-assessments.cjs", run: () => runCmd("node", [path.join(repoRoot, "scripts", "check-assessments.cjs")], { cwd: repoRoot }) },
      { label: "scripts/check-payments.cjs", run: () => runCmd("node", [path.join(repoRoot, "scripts", "check-payments.cjs")], { cwd: repoRoot }) },
    ];
    if (options.withBuild) {
      gates.push({ label: "npm run build", run: () => runNpm(["run", "build"], { cwd: repoRoot, timeoutMs: 240000 }) });
    }
    if (options.withSeo) {
      gates.push({
        label: "scripts/check-seo.cjs",
        run: () => runCmd("node", [path.join(repoRoot, "scripts", "check-seo.cjs"), "--base", client.baseUrl.origin], { cwd: repoRoot }),
      });
      gates.push({
        label: "scripts/e2e-seo/run-all.cjs",
        run: () =>
          runCmd(
            "node",
            [path.join(repoRoot, "scripts", "e2e-seo", "run-all.cjs"), "--base", client.baseUrl.origin, "--today", todayIST],
            { cwd: repoRoot }
          ),
      });
    }
    for (const g of gates) {
      const res = g.run();
      if (res.status !== 0) {
        fail(g.label, `${g.label} failed (exit ${res.status}): ${res.stderr || res.stdout}`);
      }
    }
  });
}

module.exports = {
  runTier4,
};
