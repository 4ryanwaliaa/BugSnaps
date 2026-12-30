/* Checks the plans that cover every tool (BugSnaps Pro and Agency), the yearly
 * prices, and reports in an agency's own name.
 *
 *   node scripts/check-suite-plans.cjs
 *   ENGINE_DIR=<checkout of the scanner>/services/scanner node scripts/check-suite-plans.cjs
 *
 * With ENGINE_DIR it also compares each price with what the scanner charges.
 * No network, no account and no payment.
 */
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { PDFDocument } = require("pdf-lib");
const { loadTs, root } = require("./load-ts.cjs");
const { report, finding } = require("./assurance-benchmark.cjs");

const load = loadTs({ "pdf-lib": require("pdf-lib"), "@pdf-lib/fontkit": require("@pdf-lib/fontkit") }, {
  // The PDF's fonts are files of this site. Nothing else may be asked for.
  fetch: async (url) => {
    assert.match(String(url), /^\/fonts\/[\w-]+\.ttf$/);
    return new Response(fs.readFileSync(path.join(root, "public", String(url))));
  },
});
const { SUITE_PLANS, SUBSCRIPTION, TOOL_PRICING_PLANS, suiteSaving, formatToolPrice } = load("lib/plans.ts");
const { needsFullPageLoad } = load("lib/document-routes.ts");
const { assessmentFromReport } = load("lib/mypentest/assurance/model.ts");
const { reportDocument, resultState } = load("lib/mypentest/assurance/document.ts");
const { FILES, resultFile } = load("lib/mypentest/result-files.ts");
const { brandedDocument, brandSlug, cleanBrandName, inBrand, readBrand } = load("lib/mypentest/report-brand.ts");

const checks = [];
const check = (name, run) => checks.push([name, run]);
const team = TOOL_PRICING_PLANS.phishlens.tiers.find((tier) => tier.id === "phishlens-team");
const managed = TOOL_PRICING_PLANS.endpointradar.tiers.find((tier) => tier.id === "endpointradar-managed");

check("a yearly plan costs less than twelve months", () => {
  const plans = [
    [SUBSCRIPTION.inr, SUBSCRIPTION.yearlyInr], [SUBSCRIPTION.usdCents, SUBSCRIPTION.yearlyUsdCents],
    [team.inrPaise, team.yearlyInrPaise], [team.usdCents, team.yearlyUsdCents],
    [managed.inrPaise, managed.yearlyInrPaise], [managed.usdCents, managed.yearlyUsdCents],
    ...Object.values(SUITE_PLANS).flatMap((plan) => [[plan.inrPaise, plan.yearlyInrPaise], [plan.usdCents, plan.yearlyUsdCents]]),
  ];
  for (const [month, year] of plans) if (year !== null) assert.ok(year > month && year < month * 12, `${month} a month, ${year} a year`);
});

check("the site passes every plan's checkout on to the scanner, and nothing else", async () => {
  const { NextRequest } = require("next/server");
  const asked = [];
  const route = loadTs({ "next/server": require("next/server") }, {
    process: { env: { MYPENTEST_ENGINE_URL: "http://scanner.test", NODE_ENV: "test" } },
    fetch: async (url) => { asked.push(new URL(url).pathname); return new Response("{}", { status: 200 }); },
  })("app/mypentest/api/[...path]/route.ts");
  const call = async (method, where) => (await route[method](new NextRequest(`http://site.test/mypentest/api/${where}`, { method, body: method === "POST" ? "{}" : undefined }), { params: Promise.resolve({ path: where.split("/") }) })).status;
  for (const product of ["phishlens", "endpointradar", ...Object.keys(SUITE_PLANS)]) {
    assert.equal(await call("GET", `tools/${product}/subscription`), 200, product);
    for (const step of ["start", "confirm", "cancel", "refresh"]) assert.equal(await call("POST", `tools/${product}/subscription/${step}`), 200, `${product} ${step}`);
  }
  assert.equal(asked.length, 20);
  for (const where of ["tools/other/subscription", "tools/pro/pass/start", "tools/pro/subscription/start/x"]) assert.equal(await call("POST", where), 404, where);
  assert.equal(asked.length, 20);
});

check("no yearly plan in rupees is too large for the bank to renew by itself", () => {
  const AUTOMATIC_LIMIT = 1_500_000; // ₹15,000 in paise
  for (const paise of [SUBSCRIPTION.yearlyInr, team.yearlyInrPaise, managed.yearlyInrPaise, ...Object.values(SUITE_PLANS).map((plan) => plan.yearlyInrPaise)]) {
    if (paise !== null) assert.ok(paise <= AUTOMATIC_LIMIT, `${paise} paise needs an approval at every renewal`);
  }
});

check("a saving is shown only when there is one", () => {
  for (const region of ["in", "intl"]) {
    const field = region === "in" ? "inrPaise" : "usdCents";
    const apart = SUBSCRIPTION[region === "in" ? "inr" : "usdCents"] + team[field] + managed[field] + (region === "in" ? 9_900 : 0);
    assert.equal(suiteSaving(region), Math.max(0, apart - SUITE_PLANS.pro[field]));
  }
});

check("the plan pages load as their own document, for the payment windows", () => {
  for (const plan of Object.values(SUITE_PLANS)) {
    assert.ok(needsFullPageLoad(plan.href), plan.href);
    assert.ok(needsFullPageLoad(`${plan.href}?region=in`), plan.href);
  }
  assert.ok(!needsFullPageLoad("/pricing"));
});

check("analytics stays off the plan pages, whose address can hold a payment's id", () => {
  const { PRIVATE_PATH_RE } = load("lib/cookie-consent.ts");
  for (const plan of Object.values(SUITE_PLANS)) assert.ok(PRIVATE_PATH_RE.test(plan.href), plan.href);
  assert.ok(!PRIVATE_PATH_RE.test("/pricing"));
});

check("the prices are the scanner's own", () => {
  if (!process.env.ENGINE_DIR) return "skipped: set ENGINE_DIR to compare";
  const script = "import json; from scanner.web import subscriptions as s, tool_subscriptions as t; print(json.dumps({'mypentest': s.CYCLE_PRICES, **{k: p.prices for k, p in t.PRODUCTS.items()}}))";
  const engine = JSON.parse(execFileSync("python", ["-c", script], { cwd: process.env.ENGINE_DIR, env: { ...process.env, PYTHONPATH: path.join(process.env.ENGINE_DIR, "src"), PYTHONUTF8: "1" }, encoding: "utf8" }));
  const same = (name, month, year) => assert.deepEqual(engine[name], { monthly: month, yearly: year }, name);
  same("mypentest", { INR: SUBSCRIPTION.inr, USD: SUBSCRIPTION.usdCents }, { INR: SUBSCRIPTION.yearlyInr, USD: SUBSCRIPTION.yearlyUsdCents });
  for (const [name, tier] of [["phishlens", team], ["endpointradar", managed]]) same(name, { INR: tier.inrPaise, USD: tier.usdCents }, { INR: tier.yearlyInrPaise, USD: tier.yearlyUsdCents });
  for (const plan of Object.values(SUITE_PLANS)) {
    same(plan.id, { INR: plan.inrPaise, USD: plan.usdCents }, { ...(plan.yearlyInrPaise === null ? {} : { INR: plan.yearlyInrPaise }), USD: plan.yearlyUsdCents });
  }
});

/* ── Reports in an agency's own name ── */

const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const brand = readBrand({ name: "Acme & Sons <Security>", logo: { data: PIXEL, width: 1, height: 1 } });
const source = report([
  finding({ rule: "http.hsts.missing", severity: "medium" }),
  finding({ rule: "http.csp.missing", severity: "high" }),
]);
const state = resultState(assessmentFromReport(source), { now: "2026-12-30T10:00:00.000Z" });
const OWN = /BugSnaps|MyPentest|bugsnaps\.in/i;

check("every readable report carries the agency's name and none of ours", async () => {
  for (const { kind, raw } of FILES) {
    if (raw || ["json", "sarif", "pdf"].includes(kind)) continue;
    const file = await resultFile(kind, state, source, brand);
    const text = String(file.content);
    assert.ok(file.name.startsWith("acme-sons-security-"), file.name);
    assert.ok(!OWN.test(text), `${kind} still says ${OWN.exec(text)?.[0]}: …${text.slice(Math.max(0, text.search(OWN) - 80), text.search(OWN) + 60)}…`);
    if (kind === "html") assert.ok(text.includes("Acme &amp; Sons Security") && !text.includes("Acme & Sons"), "the name must be escaped");
  }
});

check("the PDF carries the agency's name and logo", async () => {
  const file = await resultFile("pdf", state, source, brand);
  const pdf = await PDFDocument.load(file.content);
  assert.equal(pdf.getAuthor(), brand.name);
  for (const value of [pdf.getTitle(), pdf.getSubject(), pdf.getCreator(), pdf.getProducer(), pdf.getKeywords()]) assert.ok(!OWN.test(value ?? ""), value);
  const plain = await PDFDocument.load((await resultFile("pdf", state, source)).content);
  assert.equal(plain.getAuthor(), "BugSnaps");
  await assert.rejects(() => resultFile("pdf", state, source, { name: "Acme", logo: { data: "data:image/png;base64,AAAA", width: 1, height: 1 } }), /logo couldn't be read/);
});

check("without a brand nothing changes", async () => {
  const doc = reportDocument(state);
  assert.equal(brandedDocument(doc, null), doc);
  const page = String((await resultFile("html", state, source)).content);
  assert.match(page, /BugSnaps MyPentest/);
  assert.ok(!page.includes("img-src"), "a page without a logo must not allow pictures");
});

check("what the site said is never reworded", () => {
  const evidence = ["User-Agent: BugSnaps-MyPentest/1.0", "https://bugsnaps.in/x", "GET /mypentest BugSnaps"];
  for (const quoted of evidence.slice(0, 2)) assert.equal(inBrand(quoted, brand), quoted);
  const doc = reportDocument(state);
  const collect = (value, key = "") => typeof value === "string" ? []
    : Array.isArray(value) ? value.flatMap((item) => collect(item, key))
      : value && typeof value === "object" ? Object.entries(value).flatMap(([name, item]) => name === "evidence" ? [JSON.stringify(item)] : collect(item, name)) : [];
  assert.deepEqual(collect(brandedDocument(doc, brand)), collect(doc));
});

check("data files keep the scanner's name", async () => {
  for (const kind of ["json", "sarif"]) {
    if (!FILES.some((item) => item.kind === kind)) continue;
    assert.equal(String((await resultFile(kind, state, source, brand)).content), String((await resultFile(kind, state, source)).content));
  }
});

check("a stored brand is checked before it is used", () => {
  assert.equal(readBrand(null), null);
  assert.equal(readBrand({ name: "  \u0007 " }), null);
  assert.equal(cleanBrandName("  Acme\n\tLtd  "), "Acme Ltd");
  assert.equal(readBrand({ name: "Acme", logo: { data: "https://example.com/logo.png", width: 1, height: 1 } }).logo, null);
  assert.equal(readBrand({ name: "Acme", logo: { data: 'data:image/png;base64,AA"><script>', width: 1, height: 1 } }).logo, null);
  assert.equal(readBrand({ name: "Acme", logo: { data: "data:image/svg+xml;base64,AAAA", width: 1, height: 1 } }).logo, null);
  assert.equal(brandSlug({ name: "東京" }), "report");
  assert.equal(inBrand("Checked by MyPentest", { name: "$& Co" }), "Checked by $& Co");
});

(async () => {
  for (const [name, run] of checks) {
    const note = await run();
    console.log(`${typeof note === "string" ? "SKIP" : "ok  "} ${name}${typeof note === "string" ? ` (${note})` : ""}`);
  }
  console.log(`${checks.length} checks finished. Pro is ${formatToolPrice(SUITE_PLANS.pro.inrPaise, "in")} or ${formatToolPrice(SUITE_PLANS.pro.usdCents, "intl")} a month.`);
})().catch((error) => { console.error(error); process.exit(1); });
