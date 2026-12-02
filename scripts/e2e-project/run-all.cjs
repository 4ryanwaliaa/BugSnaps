"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createProjectHttpClient, normalizePath } = require("./lib/http.cjs");
const { safeRmSync } = require("./lib/cli-runner.cjs");
const { parseHtml, extractPage, extractVideos, extractNavAndFooter, extractPricingSignals } = require("./lib/dom-extract.cjs");
const {
  CORE_PRODUCT_ROUTES,
  parseSitemapXml,
  discoverLandingPages,
  classifyLandingProduct,
  buildLinkGraphs,
} = require("./lib/discovery.cjs");
const { runTier1 } = require("./checks/tier1-smoke-contracts.cjs");
const { runTier2 } = require("./checks/tier2-boundaries-neg.cjs");
const { runTier3 } = require("./checks/tier3-parity-ecosystem.cjs");
const { runTier4 } = require("./checks/tier4-scale-gates.cjs");
const { startMockSite } = require("./fixtures/mock-site.cjs");

const DEFAULT_REPO_ROOT = path.resolve(__dirname, "..", "..");

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function printUsage() {
  console.log(`BugSnaps Opaque-Box 4-Tier E2E Test Suite

Usage:
  node scripts/e2e-project/run-all.cjs [options]

Options:
  --base <url>          Target server origin (default: http://localhost:3100)
  --tier <1|2|3|4|...>  Comma-separated tiers to run (default: 1,2,3,4)
  --feature <F1..F7>    Optional comma-separated feature filter (e.g. F1,F2)
  --self-test           Run isolated mock-site baseline (103 tests) + 24 defect mutations
  --with-seo            Run delegated scripts/check-seo.cjs & scripts/e2e-seo/run-all.cjs (default in live mode)
  --skip-seo            Skip delegated SEO scripts in live mode
  --with-build          Also execute npm run build & npx tsc --noEmit (off by default to protect running .next)
  --repo <path>         Repository root for R6 & open-source/ CLI checks (default: repo root)
  --report <path>       Write JSON report to file
  --json                Print JSON report to stdout
  --concurrency <n>     HTTP fetch concurrency (default: 8)
  --today <YYYY-MM-DD>  Override IST calendar date (default: current IST date)
  --help, -h            Show this help message and exit 0
`);
}

function parseCliArgs(argv) {
  const opts = {
    help: false,
    selfTest: false,
    base: "http://localhost:3100",
    wwwBase: null,
    report: null,
    tiers: new Set([1, 2, 3, 4]),
    features: null,
    concurrency: 8,
    today: getTodayIST(),
    json: false,
    withSeo: null, // null => true in live mode, false in --self-test
    withBuild: false,
    repo: DEFAULT_REPO_ROOT,
  };

  function requireArgValue(flag, index) {
    if (index + 1 >= argv.length) throw new Error(`Missing value for CLI flag: ${flag}`);
    const val = argv[index + 1];
    if (!val || val.startsWith("--")) throw new Error(`Missing value for CLI flag: ${flag}`);
    return val;
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--self-test") opts.selfTest = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--with-seo") opts.withSeo = true;
    else if (arg === "--skip-seo") opts.withSeo = false;
    else if (arg === "--with-build") opts.withBuild = true;
    else if (arg === "--base") {
      opts.base = requireArgValue(arg, i);
      i++;
    } else if (arg === "--www-base") {
      opts.wwwBase = requireArgValue(arg, i);
      i++;
    } else if (arg === "--repo") {
      opts.repo = path.resolve(requireArgValue(arg, i));
      i++;
    } else if (arg === "--report") {
      opts.report = requireArgValue(arg, i);
      i++;
    } else if (arg === "--concurrency") {
      const raw = requireArgValue(arg, i);
      i++;
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 1) throw new Error(`Invalid --concurrency: ${raw}`);
      opts.concurrency = n;
    } else if (arg === "--today") {
      const val = requireArgValue(arg, i);
      i++;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) throw new Error(`Invalid --today (YYYY-MM-DD): ${val}`);
      opts.today = val;
    } else if (arg === "--tier") {
      const raw = requireArgValue(arg, i);
      i++;
      const tokens = raw.split(",").map((s) => s.trim()).filter(Boolean);
      if (tokens.length === 0 || tokens.some((t) => !/^[1-4]$/.test(t))) {
        throw new Error(`Invalid --tier: ${raw}`);
      }
      opts.tiers = new Set(tokens.map(Number));
    } else if (arg === "--feature") {
      const raw = requireArgValue(arg, i);
      i++;
      const tokens = raw.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
      if (tokens.length === 0 || tokens.some((t) => !/^F[1-7]$/.test(t))) {
        throw new Error(`Invalid --feature: ${raw}`);
      }
      opts.features = new Set(tokens);
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  if (opts.withSeo === null) {
    opts.withSeo = !opts.selfTest;
  }
  return opts;
}

async function executeSuite(options) {
  const canonicalOrigin = "https://bugsnaps.in";
  const client = createProjectHttpClient({
    baseUrl: options.base,
    wwwBaseUrl: options.wwwBase,
    canonicalOrigin,
    concurrency: options.concurrency,
  });

  const errors = [];
  const warnings = [];
  const testResults = [];

  const fail = (checkId, url, message, meta = {}) => {
    errors.push({ checkId, url, message, ...meta });
  };
  const warn = (checkId, url, message, meta = {}) => {
    warnings.push({ checkId, url, message, ...meta });
  };
  const recordTestResult = (entry) => {
    testResults.push(entry);
  };

  async function safeFetch(routePath) {
    try {
      return await client.getText(routePath);
    } catch (err) {
      return {
        url: client.mapToBaseUrl(routePath),
        status: 0,
        contentType: "",
        xRobotsTag: "",
        location: "",
        csp: "",
        headers: new Headers(),
        body: "",
        error: err.message || String(err),
      };
    }
  }

  const [robotsRes, sitemapRes, llmsRes] = await Promise.all([
    safeFetch("/robots.txt"),
    safeFetch("/sitemap.xml"),
    safeFetch("/llms.txt"),
  ]);

  const parsedSitemap = parseSitemapXml(sitemapRes.body);
  const sitemapPathSet = new Set();
  const sitemapPaths = [];
  for (const entry of parsedSitemap.entries) {
    try {
      const u = new URL(entry.loc);
      const p = normalizePath(u.pathname);
      if (!sitemapPathSet.has(p)) {
        sitemapPathSet.add(p);
        sitemapPaths.push(p);
      }
    } catch {
      // handled in checks
    }
  }

  const essentialPaths = [
    "/",
    "/products",
    "/pricing",
    ...CORE_PRODUCT_ROUTES,
    "/open-source",
    "/community",
    "/site-map",
  ];
  const pathsToFetch = [...new Set([...sitemapPaths, ...essentialPaths])];
  const pages = new Map();

  await client.runPool(pathsToFetch, async (routePath) => {
    const res = await safeFetch(routePath);
    if (res.status === 200 && res.contentType.includes("text/html")) {
      const tree = parseHtml(res.body);
      const parsed = extractPage(res.body, routePath, canonicalOrigin);
      const videos = extractVideos(res.body, tree);
      const navFooter = extractNavAndFooter(res.body, canonicalOrigin, tree);
      const pricing = extractPricingSignals(res.body, parsed, tree);
      pages.set(routePath, { res, parsed, videos, navFooter, pricing });
    } else {
      pages.set(routePath, { res, parsed: null, videos: null, navFooter: null, pricing: null });
    }
  });

  const landingPaths = discoverLandingPages(sitemapPaths, pages);
  const landingProducts = new Map();
  for (const p of landingPaths) {
    landingProducts.set(p, classifyLandingProduct(p, pages.get(p)));
  }

  const graphs = buildLinkGraphs(sitemapPaths, pages, canonicalOrigin);

  const ownPytestScratch = !options.pytestBasetemp
    ? fs.mkdtempSync(path.join(os.tmpdir(), "bugsnaps-e2e-pytest-"))
    : null;
  const effectiveOptions = ownPytestScratch
    ? { ...options, pytestBasetemp: path.join(ownPytestScratch, "basetemp") }
    : options;

  const ctx = {
    client,
    discovery: {
      robotsRes,
      sitemapRes,
      llmsRes,
      parsedSitemap,
      sitemapEntries: parsedSitemap.entries,
      sitemapPaths,
    },
    pages,
    landingPaths,
    landingProducts,
    graphs,
    repoRoot: effectiveOptions.repo,
    options: effectiveOptions,
    todayIST: effectiveOptions.today || getTodayIST(),
    fail,
    warn,
    recordTestResult,
  };

  try {
    if (effectiveOptions.tiers.has(1)) await runTier1(ctx);
    if (effectiveOptions.tiers.has(2)) await runTier2(ctx);
    if (effectiveOptions.tiers.has(3)) await runTier3(ctx);
    if (effectiveOptions.tiers.has(4)) await runTier4(ctx);
  } finally {
    if (ownPytestScratch) safeRmSync(ownPytestScratch);
  }

  const summaryByFeature = {};
  for (const tr of testResults) {
    if (!summaryByFeature[tr.feature]) {
      summaryByFeature[tr.feature] = { total: 0, passed: 0, failed: 0 };
    }
    summaryByFeature[tr.feature].total++;
    if (tr.passed) summaryByFeature[tr.feature].passed++;
    else summaryByFeature[tr.feature].failed++;
  }

  return {
    base: client.baseUrl.origin,
    checkedAt: new Date().toISOString(),
    todayIST: ctx.todayIST,
    tiersRun: [...options.tiers].sort(),
    totalChecks: testResults.length,
    passedChecks: testResults.filter((t) => t.passed).length,
    failedChecks: testResults.filter((t) => !t.passed).length,
    landingPagesDiscovered: landingPaths.length,
    pagesCrawled: pages.size,
    errorCount: errors.length,
    warningCount: warnings.length,
    summaryByFeature,
    testResults,
    errors,
    warnings,
  };
}

const SELF_TEST_MUTATIONS = [
  { id: "MUT-F1-MISSING-PRODUCT", expectedCheckId: "T1-F1-03", tiers: new Set([1]), features: new Set(["F1"]) },
  { id: "MUT-F1-PRIVATE-LEAK", expectedCheckId: "T2-F1-02", tiers: new Set([2]), features: new Set(["F1"]) },
  { id: "MUT-F1-404-SOFT", expectedCheckId: "T2-F1-01", tiers: new Set([2]), features: new Set(["F1"]) },
  { id: "MUT-F2-ADR-ACRONYM", expectedCheckId: "T1-F2-03", tiers: new Set([1]), features: new Set(["F2"]) },
  { id: "MUT-F2-ADR-PHRASE", expectedCheckId: "T2-F2-02", tiers: new Set([2]), features: new Set(["F2"]) },
  { id: "MUT-F2-ADDRESS-BENIGN", expectedCheckId: null, expectZeroErrors: true, tiers: new Set([1, 2]), features: new Set(["F2"]) },
  { id: "MUT-F2-STALE-DISCLAIM", expectedCheckId: "T1-F2-01", tiers: new Set([1]), features: new Set(["F2"]) },
  { id: "MUT-F3-LOW-COUNT", expectedCheckId: "T1-F3-01", tiers: new Set([1]), features: new Set(["F3"]) },
  { id: "MUT-F3-ORPHAN-LEAF", expectedCheckId: "T1-F3-05", tiers: new Set([1]), features: new Set(["F3"]) },
  { id: "MUT-F3-SOFT-404", expectedCheckId: "T2-F3-02", tiers: new Set([2]), features: new Set(["F3"]) },
  { id: "MUT-F3-THIN-PAGE", expectedCheckId: "T2-F3-03", tiers: new Set([2]), features: new Set(["F3"]) },
  { id: "MUT-F4-BROKEN-VIDEO", expectedCheckId: "T1-F4-02", tiers: new Set([1]), features: new Set(["F4"]) },
  { id: "MUT-F4-SRT-CAPTION", expectedCheckId: "T1-F4-04", tiers: new Set([1]), features: new Set(["F4"]) },
  { id: "MUT-F4-NO-VIDEOOBJECT", expectedCheckId: "T1-F4-05", tiers: new Set([1]), features: new Set(["F4"]) },
  { id: "MUT-F4-EAGER-YOUTUBE", expectedCheckId: "T2-F4-04", tiers: new Set([2]), features: new Set(["F4"]) },
  { id: "MUT-F5-MISSING-BUNDLE", expectedCheckId: "T1-F5-03", tiers: new Set([1]), features: new Set(["F5"]) },
  { id: "MUT-F5-REGION-BROKEN", expectedCheckId: "T1-F5-04", tiers: new Set([1]), features: new Set(["F5"]) },
  { id: "MUT-F5-BAD-BUNDLE-MATH", expectedCheckId: "T2-F5-02", tiers: new Set([2]), features: new Set(["F5"]) },
  { id: "MUT-F5-NO-TRIAL", expectedCheckId: "T1-F5-02", tiers: new Set([1]), features: new Set(["F5"]) },
  { id: "MUT-F6-NO-OPENSOURCE-PAGE", expectedCheckId: "T1-F6-01", tiers: new Set([1]), features: new Set(["F6"]) },
  { id: "MUT-F6-CLI-CRASH", expectedCheckId: "T2-F6-01", tiers: new Set([2]), features: new Set(["F6"]) },
  { id: "MUT-F6-MISSING-LICENSE", expectedCheckId: "T1-F6-02", tiers: new Set([1]), features: new Set(["F6"]) },
  { id: "MUT-F7-NOT-PRIVATE", expectedCheckId: "T1-F7-01", tiers: new Set([1]), features: new Set(["F7"]) },
  { id: "MUT-F7-SECRET-LEAK", expectedCheckId: "T2-F7-01", tiers: new Set([2]), features: new Set(["F7"]) },
];

async function runSelfTest(options) {
  const results = [];
  let allPassed = true;

  // 1. Clean baseline across ALL 4 tiers (103 tests)
  const cleanSite = await startMockSite(null);
  let cleanReport;
  try {
    cleanReport = await executeSuite({
      ...options,
      isSelfTest: true,
      withSeo: false,
      base: cleanSite.baseUrl,
      concurrency: Math.max(options.concurrency, 16),
      repo: cleanSite.repoRoot,
      pytestBasetemp: path.join(cleanSite.repoRoot, ".pytest-tmp"),
      tiers: new Set([1, 2, 3, 4]),
      today: "2026-11-21",
    });
  } finally {
    await cleanSite.close();
  }

  const cleanOk = cleanReport.errorCount === 0 && cleanReport.totalChecks === 103 && cleanReport.failedChecks === 0;
  if (!cleanOk) allPassed = false;
  results.push({
    case: "CLEAN-BASELINE",
    passed: cleanOk,
    totalChecks: cleanReport.totalChecks,
    passedChecks: cleanReport.passedChecks,
    errorCount: cleanReport.errorCount,
    errors: cleanReport.errors,
  });

  // 2. Negative & negative-control mutations
  for (const mut of SELF_TEST_MUTATIONS) {
    const site = await startMockSite(mut.id);
    let report;
    try {
      report = await executeSuite({
        ...options,
        isSelfTest: true,
        withSeo: false,
        base: site.baseUrl,
        concurrency: Math.max(options.concurrency, 16),
        repo: site.repoRoot,
        pytestBasetemp: path.join(site.repoRoot, ".pytest-tmp"),
        tiers: mut.tiers,
        features: mut.features || null,
        today: "2026-11-21",
      });
    } finally {
      await site.close();
    }

    if (mut.expectZeroErrors) {
      const ok = report.errorCount === 0;
      if (!ok) allPassed = false;
      results.push({
        case: mut.id,
        expectedCheckId: "NONE (0 false positives)",
        passed: ok,
        matchedErrors: report.errorCount,
        sampleMessage: report.errors[0]?.message || null,
      });
    } else {
      const matched = report.errors.filter((e) => e.checkId === mut.expectedCheckId);
      const caught = matched.length > 0;
      if (!caught) allPassed = false;
      results.push({
        case: mut.id,
        expectedCheckId: mut.expectedCheckId,
        passed: caught,
        matchedErrors: matched.length,
        sampleMessage: matched[0]?.message || null,
      });
    }
  }

  const summary = {
    mode: "self-test",
    passed: allPassed,
    cleanBaselinePassed: cleanOk,
    baselineTotalChecks: cleanReport.totalChecks,
    mutationsTotal: SELF_TEST_MUTATIONS.length,
    mutationsPassed: results.slice(1).filter((r) => r.passed).length,
    results,
  };

  if (options.report) {
    fs.writeFileSync(path.resolve(options.report), JSON.stringify(summary, null, 2) + "\n");
  }

  if (options.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(
      `Clean baseline: ${cleanOk ? "PASS" : "FAIL"} (${cleanReport.passedChecks}/${cleanReport.totalChecks} checks, ${cleanReport.landingPagesDiscovered} landing pages, ${cleanReport.errorCount} errors)`
    );
    if (!cleanOk) {
      for (const e of cleanReport.errors) console.error(`  [ERR ${e.checkId}] ${e.url}: ${e.message}`);
    }
    for (const r of results.slice(1)) {
      console.log(
        `  [${r.passed ? "PASS" : "FAIL"}] ${r.case} -> ${r.expectedCheckId}${r.sampleMessage ? `: ${r.sampleMessage}` : ""}`
      );
    }
    console.log(
      `\nSelf-test summary: ${summary.mutationsPassed}/${summary.mutationsTotal} mutation cases passed; baseline ${cleanOk ? "PASSED" : "FAILED"} (${cleanReport.totalChecks} checks).`
    );
  }

  process.exitCode = allPassed ? 0 : 1;
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    process.exitCode = 0;
    return;
  }

  if (options.selfTest) {
    await runSelfTest(options);
    return;
  }

  const report = await executeSuite({ ...options, isSelfTest: false });
  if (options.report) {
    fs.writeFileSync(path.resolve(options.report), JSON.stringify(report, null, 2) + "\n");
  }

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `E2E Project Suite (${report.base}): ${report.passedChecks}/${report.totalChecks} checks passed, ${report.errorCount} errors, ${report.warningCount} warnings (tiers: ${report.tiersRun.join(",")}, landingPages=${report.landingPagesDiscovered})`
    );
    for (const w of report.warnings) console.warn(`WARN [${w.checkId}] ${w.url}: ${w.message}`);
    for (const e of report.errors) console.error(`FAIL [${e.checkId}] ${e.url}: ${e.message}`);
  }

  process.exitCode = report.errorCount > 0 ? 1 : 0;
}

main().catch((err) => {
  console.error(`Fatal E2E runner error: ${err.stack || err.message}`);
  process.exitCode = 1;
});
