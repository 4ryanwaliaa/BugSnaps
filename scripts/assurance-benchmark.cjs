/* Measures how well MyPentest processes findings, against labelled cases.
 *
 *   node scripts/assurance-benchmark.cjs              the development cases
 *   node scripts/assurance-benchmark.cjs --held-out   the cases kept aside while the rules were written
 *   add --json file.json to save the numbers
 *
 * Every case and answer is synthetic and was written before the code. The
 * numbers describe report processing - rating, joining duplicates, matching
 * advisories, comparing results. They say nothing about how many weaknesses the
 * scanner finds on a real site.
 */
const fs = require("node:fs");
const path = require("node:path");
const { loadTs, root } = require("./load-ts.cjs");

const load = loadTs();
const { assessmentFromReport } = load("lib/mypentest/assurance/model.ts");
const { readImport, mergeIssues } = load("lib/mypentest/assurance/imports/index.ts");
const { matchAdvisory, advisoryIssues } = load("lib/mypentest/assurance/advisories.ts");
const { compareAssessments } = load("lib/mypentest/assurance/compare.ts");
const { ENGINE_CHECKS } = load("lib/mypentest/assurance/engine-checks.ts");

const SITE = "https://shop.example";
const NO_THREAT = { exploited: {}, chance: {} };

/* ── Turning a case into the file or report that a customer would have ── */

/** An address of the example site, or the address itself. */
const address = (at) => (/^https?:/.test(at) ? at : `${SITE}${at}`);

function finding(item) {
  const evidence = [{ kind: "http", summary: item.summary ?? "Seen in the response", detail: null, location: item.at ?? `${SITE}/`, redacted: false }];
  if (item.exploited) evidence.push({ kind: "advisory", summary: "Listed in CISA Known Exploited Vulnerabilities", detail: null });
  if (item.epss !== undefined) evidence.push({ kind: "advisory", summary: "EPSS exploitation probability", detail: item.epss });
  return {
    rule_id: item.rule, title: item.title, severity: item.severity ?? "medium", confidence: item.confidence ?? "confirmed", location: item.at ?? `${SITE}/`,
    ...(item.page ? { page: address(item.page) } : {}), ...(item.component ? { component: { id: item.component[0].toLowerCase(), name: item.component[0], version: item.component[1], fixed_in: null } } : {}),
    cvss: { base_score: item.score ?? 5.3, vector: "" }, description: "", impact: "", remediation: "", evidence, fix_window: item.window ?? null, references: [],
  };
}

function report(findings, options = {}) {
  const pages = options.pages ?? ["/"];
  const run = options.checks ?? ENGINE_CHECKS.map((check) => check.id).filter((id) => !(options.without ?? []).includes(id));
  return {
    scan_id: options.id ?? "case", asset: "shop.example", started_at: "2026-12-01T10:00:00Z", finished_at: "2026-12-01T10:05:00Z", duration_seconds: 300, requests_sent: 10,
    stopped_early: options.stoppedEarly ?? null, plugins_run: run, plugins_not_authorised: [], counts: {}, clusters: [], findings,
    passes: run.length ? pages.map((page) => ({ rule_id: "http.hsts.missing", title: "ok", detail: "", location: `${SITE}${page}` })) : [],
    unchecked: (options.unchecked ?? []).map((item) => (typeof item === "string" ? { rule: item } : item))
      .map(({ rule, title = rule, at = "/", needs }) => ({ rule_id: rule, title, reason: "timed out", location: address(at), ...(needs ? { needs } : {}) })),
    ...(options.listed ? { pages: pages.map(address) } : {}),
    limitations: [], attack_chains: [], brief: null, ...(options.hidden ? { withheld_issues: options.hidden } : {}),
    ...(options.asked ? { asked: Object.fromEntries(Object.entries(options.asked).map(([check, paths]) => [check, paths.map(address)])) } : {}),
  };
}

function sarif(tool, results) {
  return JSON.stringify({
    version: "2.1.0", $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    runs: [{
      tool: { driver: { name: tool, rules: results.filter((item) => item["security-severity"] || item.cwe).map((item) => ({
        id: item.ruleId, properties: { ...(item["security-severity"] ? { "security-severity": item["security-severity"] } : {}), ...(item.cwe ? { tags: ["security", `external/cwe/cwe-${item.cwe}`] } : {}) },
      })) } },
      results: results.map((item) => ({
        ruleId: item.ruleId, ...(item.level ? { level: item.level } : {}), ...(item.kind ? { kind: item.kind } : {}), message: { text: item.text },
        ...(item.baselineState ? { baselineState: item.baselineState } : {}),
        ...(item.suppressed ? { suppressions: [{ kind: "external", ...(typeof item.suppressed === "string" ? { status: item.suppressed } : {}) }] } : {}),
        ...(item.at ? { locations: [{ physicalLocation: { artifactLocation: { uri: item.at.split(":")[0] }, ...(item.at.includes(":") ? { region: { startLine: Number(item.at.split(":")[1]) } } : {}) } }] } : {}),
      })),
    }],
  });
}

const imported = (text) => {
  const result = readImport("report.sarif", text);
  return result.kind === "file" ? result.file.issues : result.assessment.issues;
};

function osvRecord(id, affected, extra = {}) {
  return {
    id, summary: "Example flaw", ...extra,
    affected: affected.map(([ecosystem, name, how]) => ({
      package: { ecosystem, name },
      versions: how.versions ?? [],
      ranges: [
        ...(how.semver ?? []).map(([introduced, fixed]) => ({ type: "SEMVER", events: [{ introduced }, { fixed }] })),
        ...(how.lastAffected ?? []).map(([introduced, last]) => ({ type: "SEMVER", events: [{ introduced }, { last_affected: last }] })),
        ...(how.ecosystem ?? []).map(([introduced, fixed]) => ({ type: "ECOSYSTEM", events: [{ introduced }, { fixed }] })),
        ...(how.git ? [{ type: "GIT", events: [{ introduced: "0" }, { fixed: "abc123" }] }] : []),
      ],
    })),
  };
}

/* ── The four measurements ── */

function classification(cases) {
  let right = 0;
  const misses = [], parts = { severity: 0, standing: 0, window: 0 };
  let kept = 0, shouldKeep = 0, keptRight = 0;
  for (const item of cases) {
    const issues = item.format === "sarif" ? imported(sarif("Example Tool", [item.result])) : assessmentFromReport(report([finding(item.finding)])).issues;
    const got = issues[0] ? { severity: issues[0].severity, standing: issues[0].standing, window: issues[0].window } : null;
    if (item.expect) shouldKeep += 1;
    if (got) kept += 1;
    if (got && item.expect) {
      keptRight += 1;
      for (const part of Object.keys(parts)) if (got[part] === item.expect[part]) parts[part] += 1;
    }
    if (JSON.stringify(got) === JSON.stringify(item.expect && { severity: item.expect.severity, standing: item.expect.standing, window: item.expect.window })) right += 1;
    else misses.push({ id: item.id, expected: item.expect, got });
  }
  return { cases: cases.length, right, severity: `${parts.severity}/${shouldKeep}`, standing: `${parts.standing}/${shouldKeep}`, window: `${parts.window}/${shouldKeep}`, precision: keptRight / kept, recall: keptRight / shouldKeep, misses };
}

function duplicates(cases) {
  let right = 0, joined = 0, shouldJoin = 0, joinedRight = 0;
  const misses = [];
  for (const item of cases) {
    const issues = [];
    const mark = (ref) => `case-item-${ref};`;
    const own = item.items.filter((entry) => entry.from === "mypentest");
    if (own.length) issues.push(...assessmentFromReport(report(own.map((entry) => finding({ ...entry, summary: mark(entry.ref) })))).issues);
    for (const tool of [...new Set(item.items.map((entry) => entry.from).filter((from) => from.startsWith("sarif:")))]) {
      issues.push(...imported(sarif(tool.slice(6), item.items.filter((entry) => entry.from === tool).map((entry) => ({
        ruleId: entry.rule, level: "error", at: entry.at, cwe: entry.cwe,
        text: entry.package ? `Package: ${entry.package.split("/").slice(1).join("/")}\nInstalled Version: ${entry.version}\nVulnerability ${entry.cve ?? entry.rule}\nSeverity: HIGH\nFixed Version: \n${mark(entry.ref)}` : `${entry.title}. ${mark(entry.ref)}`,
      })))));
    }
    for (const entry of item.items.filter((one) => one.from === "osv")) {
      const [ecosystem, ...name] = entry.package.split("/");
      issues.push(...advisoryIssues({ ecosystem, name: name.join("/"), version: entry.version, source: mark(entry.ref) }, [osvRecord(entry.rule, [[ecosystem, name.join("/"), { versions: [entry.version] }]], { aliases: entry.cve ? [entry.cve] : [] })], NO_THREAT).issues);
    }
    const merged = mergeIssues(issues);
    const groupOf = new Map();
    merged.forEach((issue, index) => {
      const words = JSON.stringify([issue.evidence, issue.locations]);
      for (const entry of item.items) if (words.includes(mark(entry.ref))) groupOf.set(entry.ref, index);
    });
    const refs = item.items.map((entry) => entry.ref);
    const wanted = new Map(item.groups.flatMap((group, index) => group.map((ref) => [ref, index])));
    let same = refs.every((ref) => groupOf.has(ref));
    for (let i = 0; i < refs.length; i++) for (let j = i + 1; j < refs.length; j++) {
      const is = groupOf.has(refs[i]) && groupOf.get(refs[i]) === groupOf.get(refs[j]), should = wanted.get(refs[i]) === wanted.get(refs[j]);
      if (is) joined += 1;
      if (should) shouldJoin += 1;
      if (is && should) joinedRight += 1;
      if (is !== should) same = false;
    }
    if (same) right += 1;
    else misses.push({ id: item.id, expected: item.groups, got: refs.map((ref) => [ref, groupOf.get(ref) ?? "missing"]) });
  }
  return { cases: cases.length, right, precision: joined ? joinedRight / joined : null, recall: shouldJoin ? joinedRight / shouldJoin : null, misses };
}

function advisories(cases) {
  let right = 0, said = 0, should = 0, both = 0, fixes = 0, fixesRight = 0;
  const misses = [];
  for (const item of cases) {
    const [ecosystem, name, version] = item.package;
    const match = matchAdvisory({ ecosystem, name, version }, osvRecord(item.record ?? "GHSA-test-test-test", item.affected, item.withdrawn ? { withdrawn: "2026-01-01T00:00:00Z" } : {}));
    if (match.state === "applicable") said += 1;
    if (item.expect === "applicable") should += 1;
    if (match.state === "applicable" && item.expect === "applicable") both += 1;
    const wrongFix = "fixedIn" in item && match.fixedIn !== item.fixedIn;
    if ("fixedIn" in item) { fixes += 1; if (!wrongFix) fixesRight += 1; }
    if (match.state === item.expect && !wrongFix) right += 1;
    else misses.push({ id: item.id, expected: item.expect, fixedIn: item.fixedIn, got: match });
  }
  return { cases: cases.length, right, precision: both / said, recall: both / should, repairedVersion: `${fixesRight}/${fixes}`, misses };
}

function comparison(cases) {
  let right = 0, labels = 0, said = 0, should = 0, both = 0;
  const misses = [];
  const build = (side, id) => assessmentFromReport(report((side.issues ?? []).map((entry) => {
    const [rule, severity = "medium"] = entry.split(":");
    return (side.at?.[rule] ?? ["/"]).map((at) => finding({ rule, title: rule, severity, at: address(at), page: side.loadedBy?.[rule], component: side.components?.[rule], score: { critical: 9.5, high: 8, medium: 5, low: 3, info: 0 }[severity] }));
  }).flat(), { ...side, id }));
  for (const item of cases) {
    const result = compareAssessments(build(item.before, "before"), build(item.after, "after"), (item.earlier ?? []).map((side, index) => build(side, `earlier-${index}`)));
    const got = Object.fromEntries(result.changes.map((change) => [change.key, change.state]));
    let same = Object.keys(got).length === Object.keys(item.expect).length;
    for (const [key, state] of Object.entries(item.expect)) {
      labels += 1;
      if (got[key] === state) right += 1; else same = false;
      if (got[key] === "resolved") said += 1;
      if (state === "resolved") should += 1;
      if (got[key] === "resolved" && state === "resolved") both += 1;
    }
    if (!same) misses.push({ id: item.id, expected: item.expect, got: result.changes.map((change) => [change.key, change.state, change.reason]) });
  }
  return { cases: cases.length, labels, right, resolvedPrecision: said ? both / said : null, resolvedRecall: should ? both / should : null, misses };
}

function measure(name) {
  const data = JSON.parse(fs.readFileSync(path.join(root, "scripts", "fixtures", "assurance", `${name}.json`), "utf8"));
  return {
    classification: classification(data.classification), duplicates: duplicates(data.duplicates),
    advisories: advisories(data.advisories), comparison: comparison(data.comparison),
  };
}

const percent = (value) => (value === null || Number.isNaN(value) ? "n/a" : `${(value * 100).toFixed(1)}%`);
function print(name, result) {
  const { classification: c, duplicates: d, advisories: a, comparison: r } = result;
  console.log(`\n${name}`);
  console.log(`  Rating and filtering   ${c.right}/${c.cases} right   severity ${c.severity}, confidence ${c.standing}, deadline ${c.window}; kept the right entries: precision ${percent(c.precision)}, recall ${percent(c.recall)}`);
  console.log(`  Joining duplicates     ${d.right}/${d.cases} right   precision ${percent(d.precision)}, recall ${percent(d.recall)}`);
  console.log(`  Matching advisories    ${a.right}/${a.cases} right   "applies": precision ${percent(a.precision)}, recall ${percent(a.recall)}; repaired version ${a.repairedVersion}`);
  console.log(`  Comparing two results  ${r.right}/${r.labels} right   "resolved": precision ${percent(r.resolvedPrecision)}, recall ${percent(r.resolvedRecall)}`);
  for (const [part, value] of Object.entries(result)) for (const miss of value.misses) console.log(`  MISS ${part}: ${JSON.stringify(miss)}`);
}

module.exports = { measure, report, finding, sarif, osvRecord, SITE };

if (require.main === module) {
  const names = process.argv.includes("--held-out") ? ["development", "held-out"] : ["development"];
  const all = Object.fromEntries(names.map((name) => [name, measure(name)]));
  for (const [name, result] of Object.entries(all)) print(name, result);
  const at = process.argv.indexOf("--json");
  if (at > 0) fs.writeFileSync(process.argv[at + 1], JSON.stringify(all, null, 2));
  process.exitCode = Object.values(all.development).some((part) => part.misses.length) ? 1 : 0;
}
