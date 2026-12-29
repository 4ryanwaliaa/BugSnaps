/* eslint-disable @typescript-eslint/no-require-imports */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "..");

function createTsLoader(mocks) {
  const originalLoad = Module._load;
  const prevTs = require.extensions[".ts"];
  const prevTsx = require.extensions[".tsx"];

  function compile(mod, filename) {
    const source = fs.readFileSync(filename, "utf8");
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        resolveJsonModule: true,
      },
    });
    return mod._compile(outputText, filename);
  }

  require.extensions[".ts"] = compile;
  require.extensions[".tsx"] = compile;

  Module._load = function patchedLoad(request, parent, isMain) {
    if (Object.prototype.hasOwnProperty.call(mocks, request)) {
      return mocks[request];
    }
    if (request.startsWith("@/")) {
      const target = path.join(ROOT, request.slice(2));
      return originalLoad.call(this, target, parent, isMain);
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  return () => {
    Module._load = originalLoad;
    require.extensions[".ts"] = prevTs;
    require.extensions[".tsx"] = prevTsx;
  };
}

async function testLocalFiles(filesMod, modelMod, documentMod) {
  const { FILES, resultFile } = filesMod;
  const written = async (report) => {
    const state = documentMod.resultState(modelMod.assessmentFromReport(report), { now: "2026-11-13T12:00:00Z" });
    const files = {};
    // The PDF has a check of its own (check-mypentest-pdf.cjs).
    for (const { kind } of FILES) if (kind !== "pdf") files[kind] = (await resultFile(kind, state, report)).content;
    for (const [kind, content] of Object.entries(files)) {
      assert.equal(typeof content, "string");
      assert.ok(content.length > 20, `${kind} output too short`);
      assert.ok(!/\bundefined\b|\bNaN\b|\[object Object\]/.test(content), `${kind} shows a missing value`);
    }
    return files;
  };

  const example = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/mypentest/example-report.json"), "utf8"));
  const files = await written(example);
  assert.equal(JSON.parse(files.json).scan_id, example.scan_id);
  assert.deepEqual(JSON.parse(files.json), example, "the scan's data is saved unchanged");
  for (const kind of ["md", "html", "checklist", "tickets"]) assert.ok(files[kind].includes(example.asset), `${kind} names the site`);
  assert.ok(files.html.startsWith("<!doctype html>") && files.html.trimEnd().endsWith("</html>"));
  const sarif = JSON.parse(files.sarif);
  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs.length, 1);
  const places = example.findings?.length ?? example.clusters.reduce((sum, group) => sum + (group.confidence === "hypothesis" ? 0 : group.locations?.length || 1), 0);
  assert.equal(sarif.runs[0].results.length, places);

  // What a site puts in its answers must stay text in every file, and hidden findings must still be counted.
  const hostile = await written({
    scan_id: "scan-xss-1", authorization_id: "auth-1", asset: 'evil.test"><script>alert(1)</script>',
    started_at: "2026-11-13T00:00:00Z", finished_at: "2026-11-13T00:01:00Z", duration_seconds: 60, requests_sent: 5,
    counts: { critical: 2, high: 0, medium: 1, low: 0, info: 0 }, withheld: { critical: 2 }, clusters: [],
    findings: [{
      rule_id: "xss.test", title: 'Reflected <img src=x onerror="alert(2)">', severity: "medium", confidence: "confirmed", asset: "evil.test",
      location: 'https://evil.test/?q="><script>alert(3)</script>', cvss: { base_score: 6.1, vector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N" },
      cwe: 79, owasp: "A03:2021", summary: "Test <script>alert(4)</script>", description: "Desc <b>raw</b>", impact: "Impact", remediation: "Escape output",
      references: ["https://owasp.org", "javascript:alert(7)"], evidence: [{ kind: "body", summary: "Payload", detail: "<script>alert(5)</script>", redacted: false }], tags: [],
    }],
    notes: ["Note <script>alert(6)</script>"],
  });
  assert.ok(!/<script|<img src=x|<b>raw/.test(hostile.html), "HTML export must escape markup from the site");
  assert.ok(!/href="javascript:/i.test(hostile.html), "only web links may be opened from a report");
  assert.ok(hostile.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.match(hostile.html, /2 critical/, "hidden critical findings stay counted");
  assert.match(hostile.md, /2 critical/);

  // A result without findings says what was not found, and never that the site is safe.
  const empty = await written({
    scan_id: "scan-empty", authorization_id: "auth-empty", asset: "clean.example.com", started_at: "2026-11-13T00:00:00Z", finished_at: "2026-11-13T00:00:10Z",
    duration_seconds: 10, requests_sent: 0, counts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 }, withheld: null, clusters: [], findings: [], notes: [],
  });
  assert.equal(JSON.parse(empty.sarif).runs[0].results.length, 0);
  for (const kind of ["md", "html"]) {
    assert.match(empty[kind], /No check finished, so this result says nothing about the site\./);
    const claims = empty[kind].replace(/<[^>]+>/g, " ").split(/(?<=[.!?])\s+|\n+/).filter((line) => /\b(secure|safe|no (problems|issues|vulnerabilities))\b/i.test(line) && !/\bcan('|&#39;|’)t (show|prove)\b/i.test(line));
    assert.deepEqual(claims, [], `${kind} promises too much`);
  }

  const state = documentMod.resultState(modelMod.assessmentFromReport(example), { now: "2026-11-13T12:00:00Z" });
  await assert.rejects(resultFile("json", state, null), /isn't kept with a saved result/, "a saved result has no scan data to hand out");
}

async function testPlansModule(plansMod) {
  assert.ok(Array.isArray(plansMod.FALLBACK_PLANS) && plansMod.FALLBACK_PLANS.length >= 2);
  for (const plan of plansMod.FALLBACK_PLANS) {
    assert.equal(plan.history, false, `FALLBACK_PLANS.${plan.id}.history must be false`);
    for (const fmt of ["json", "md", "html", "sarif", "pdf"]) {
      assert.ok(plan.exports.includes(fmt), `FALLBACK_PLANS.${plan.id}.exports must include ${fmt}`);
    }
  }

  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        free: {
          title: "Free",
          public: true,
          order: 0,
          history: true,
          exports: "none",
          severities: ["medium", "low"],
        },
        plus: {
          title: "Plus",
          public: true,
          order: 1,
          price: 49900,
          scans: 2,
          scanPack: true,
          lifetimeScans: true,
          history: true,
          exports: [],
        },
      }),
    });

    const catalog = await plansMod.getPlans();
    const staleFree = catalog.find((p) => p.id === "free");
    const stalePlus = catalog.find((p) => p.id === "plus");
    assert.ok(staleFree && stalePlus);
    assert.equal(staleFree.history, false, "getPlans must override stale Firebase catalog history:true");
    assert.deepEqual(staleFree.exports, ["json", "md", "html", "sarif", "pdf"]);
    assert.equal(stalePlus.history, false);
    assert.deepEqual(stalePlus.exports, ["json", "md", "html", "sarif", "pdf"]);

    const merged = plansMod.withEngine(stalePlus, {
      name: "plus",
      title: "Plus",
      price: 49900,
      yearly_price: 0,
      currency: "INR",
      period_days: 30,
      max_concurrent_scans: 2,
      max_scans: 2,
      scan_window_days: 30,
      lifetime_scans: true,
      scan_pack: true,
      purchasable: true,
      max_targets_per_scan: 10000,
      max_crawl_pages: 50000,
      max_crawl_depth: 4,
      scan_deadline_seconds: 3600,
      allow_active_safe: true,
      severities: ["critical", "high", "medium", "low", "info"],
      manual_testing: false,
      history: true,
      exports: [],
    });
    assert.equal(merged.history, false);
    assert.deepEqual(merged.exports, ["json", "md", "html", "sarif", "pdf"]);
    assert.ok(!/saved to your history/i.test(plansMod.historyLabel(stalePlus.history)));
  } finally {
    globalThis.fetch = origFetch;
  }
}

function testUiComponentWiring() {
  const assessmentSrc = fs.readFileSync(
    path.join(ROOT, "components/mypentest/app/assessment.tsx"),
    "utf8",
  );
  assert.ok(!assessmentSrc.includes("saveToHistory"), "assessment.tsx must not reference saveToHistory");
  assert.ok(!assessmentSrc.includes("firebase/database"), "assessment.tsx must not directly import firebase/database");
  assert.ok(assessmentSrc.includes("await api.scan(id)"), "progress must poll the memory API");
  assert.ok(!assessmentSrc.includes("@/lib/mypentest/history"));

  const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
  // Every screen of the scanner works from the engine's answer and from what the owner keeps on the device.
  for (const folder of ["components/mypentest/app", "components/mypentest/result", "components/mypentest/report", "lib/mypentest", "lib/mypentest/assurance"]) {
    for (const name of fs.readdirSync(path.join(ROOT, folder)).filter((item) => /\.tsx?$/.test(item))) {
      assert.ok(!/firebase\/database|saveToHistory|loadFromHistory|deleteFromHistory/.test(read(`${folder}/${name}`)), `${folder}/${name} must not store or read scans in Firebase`);
    }
  }
  assert.ok(read("lib/mypentest/assurance/history.ts").includes("indexedDB"), "kept results stay in the browser");
  assert.ok(read("components/mypentest/result/downloads.tsx").includes("resultFile("), "files are made on the device");

  const progressSrc = fs.readFileSync(
    path.join(ROOT, "components/mypentest/app/progress.tsx"),
    "utf8",
  );
  assert.ok(progressSrc.includes("job.target_count ?? job.targets.length"), "progress.tsx must support target_count from slim live snapshots");
}

async function main() {
  const restore = createTsLoader({
    "server-only": {},
    "@/lib/firebase-auth": {},
    "firebase/database": new Proxy({}, { get() { throw new Error("Scan code must never access Firebase Database"); } }),
  });

  try {
    const filesMod = require(path.join(ROOT, "lib/mypentest/result-files.ts"));
    const modelMod = require(path.join(ROOT, "lib/mypentest/assurance/model.ts"));
    const documentMod = require(path.join(ROOT, "lib/mypentest/assurance/document.ts"));
    const plansMod = require(path.join(ROOT, "lib/plans.ts"));

    await testLocalFiles(filesMod, modelMod, documentMod);
    await testPlansModule(plansMod);
    testUiComponentWiring();
    console.log("check-firebase-storage: PASS (files made on the device, plans without stored history, no scan data in Firebase)");
  } finally {
    restore();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
