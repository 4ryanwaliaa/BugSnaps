/* Checks what MyPentest says about gaps, changes over time and dates, and every
 * file that a result can be saved as.
 *
 *   node scripts/check-assurance-reports.cjs
 *
 * No network and no real data. check-assurance.cjs covers how findings are
 * read, rated and compared; check-mypentest-pdf.cjs covers the PDF.
 */
const assert = require("node:assert/strict");
const { loadTs } = require("./load-ts.cjs");
const { report, finding, sarif, SITE } = require("./assurance-benchmark.cjs");

const load = loadTs();
const at = "lib/mypentest/assurance";
const { ENGINE_AREAS, ENGINE_CHAINS } = load(`${at}/engine-checks.ts`);
const { assessmentFromReport } = load(`${at}/model.ts`);
const { groupUnfinished, openQuestions, NEEDS, QUESTIONS_TITLE } = load(`${at}/gaps.ts`);
const { reportDocument, resultState } = load(`${at}/document.ts`);
const { answerTopic } = load(`${at}/assistant.ts`);
const { compareAssessments, sinceWhen } = load(`${at}/compare.ts`);
const { coverageGap, postureOf } = load(`${at}/posture.ts`);
const { rankIssues } = load(`${at}/prioritise.ts`);
const { readAssessment } = load(`${at}/restore.ts`);
const { readImport, assessmentFromImport } = load(`${at}/imports/index.ts`);
const { trendOf, trendLine, TREND_POINTS } = load(`${at}/trend.ts`);
const { togetherOf, PLAIN_TOGETHER } = load(`${at}/together.ts`);
const { PLAIN_AREAS } = load(`${at}/areas.ts`);
const { remarksOf } = load(`${at}/remarks.ts`);
const { fromMarkdown, safeText } = load(`${at}/text.ts`);
const { isClassified } = load(`${at}/guides/software.ts`);
const { FILES, fileName, resultFile } = load("lib/mypentest/result-files.ts");

const NOW = "2026-12-27T10:00:00.000Z";
const checks = [];
const check = (name, run) => checks.push([name, run]);
const stateOf = (assessment, more = {}) => resultState(assessment, { now: NOW, ...more });
const gap = (rule_id, needs, more = {}) => ({ rule_id, title: `Title of ${rule_id}`, reason: "Technical reason.", location: `${SITE}/`, ...(needs ? { needs } : {}), ...more });
const withGaps = (unchecked, more = {}) => ({ ...report([finding({ rule: "http.hsts.missing", severity: "medium" })]), unchecked, ...more });
const written = async (state, source = null) => Object.fromEntries(await Promise.all(FILES.filter((item) => item.kind !== "pdf" && (source || !item.raw))
  .map(async ({ kind }) => [kind, String((await resultFile(kind, state, source)).content)])));

/* ── Checks that broke off, and questions that nobody can settle from outside ── */

/** Every question that the engine can leave open (scanner/findings/gaps.py), by the rule that raises it. */
const ENGINE_QUESTIONS = {
  "authz.idor": "test-account", "authz.admin-api": "person", "session.lifecycle": "test-account", "session.logout-ineffective": "test-account",
  "session.cookie.long-lived": "test-account", "session.fixation": "person", "password-reset.workflow": "person", "webhook.signature-verification": "person",
  "auth.rate-limit": "test-account", "http.csrf.missing-token": "person", "upload.surface": "person", "page.cors.null-origin": "person",
  "baas.public-data": "person", "exposure.config-file": "person", "cve.match": "server",
};

check("each question of the engine is asked in plain words", () => {
  const jargon = /\b(XSS|CSRF|CORS|CSP|HSTS|SQLi?|SSRF|JWTs?|TLS|DOM|APIs?|IDOR|payloads?|endpoints?|HTTP|OTP|authentication|authori[sz]ation|identit(y|ies)|provider|receiver|enforce\w*|markup)\b/;
  for (const [rule, need] of Object.entries(ENGINE_QUESTIONS)) {
    const [question, ...more] = openQuestions([{ ruleId: rule, title: "Technical title", reason: "Technical reason.", location: SITE, needs: need }]);
    assert.equal(more.length, 0);
    assert.ok(!question.text.includes("Technical"), `${rule} has no plain question`);
    assert.ok(!jargon.test(question.text), `${rule}: ${jargon.exec(question.text)?.[0]}`);
    assert.deepEqual(question.technical, ["Technical title: Technical reason."], "a developer still sees what the engine wrote");
  }
  const places = openQuestions(["sign-in", "scope", "no-page"].flatMap((needs) => ["a", "b"].map((page) => ({ ruleId: "http.headers", title: "Headers", reason: "x", location: `${SITE}/${page}`, needs }))));
  assert.deepEqual(places.map((item) => item.need), ["sign-in", "scope", "no-page"]);
  for (const item of places) assert.match(item.text, /\b2 (pages|other addresses|addresses)\b/);
});

check("an open question doesn't make a scan partial, and a check that broke off does", async () => {
  const open = Object.entries(ENGINE_QUESTIONS).map(([rule, need]) => gap(rule, need));
  const calm = assessmentFromReport(withGaps(open));
  assert.equal(calm.coverage.state, "complete");
  assert.equal(coverageGap(calm), null);
  assert.equal(postureOf(calm, rankIssues(calm.issues)).partial, false);

  const broken = assessmentFromReport(withGaps([...open, gap("transport.tls", null, { reason: "The page took too long to answer." })]));
  assert.equal(broken.coverage.state, "partial");
  assert.match(coverageGap(broken), /^This is a partial result: 1 check could not be completed on 1 page\.$/);
  assert.equal(groupUnfinished(broken.coverage.unfinished).length, 1);
  // An older engine doesn't say what a check needs. Its gaps count as before.
  assert.equal(assessmentFromReport(withGaps([gap("authz.idor", null)])).coverage.state, "partial");
  assert.equal(assessmentFromReport(withGaps([gap("authz.idor", "something new")])).coverage.state, "partial", "an unknown word must not hide a gap");
});

check("open questions are shown in every report and never read as a pass", async () => {
  const state = stateOf(assessmentFromReport(withGaps([gap("authz.idor", "test-account"), gap("http.headers", "sign-in", { location: `${SITE}/account` }), gap("transport.tls", null)])));
  const files = await written(state);
  for (const kind of ["html", "md"]) {
    const text = files[kind].replace(/&#39;|&#x27;|&rsquo;/g, "'").replace(/\\/g, "");
    assert.ok(text.includes(QUESTIONS_TITLE), kind);
    assert.ok(text.includes("They are not passes."), kind);
    assert.ok(text.includes("two test accounts") && text.includes("closed to visitors"), kind);
    assert.match(text, /did not finish/, kind);
  }
  const { lines } = answerTopic("coverage", state);
  assert.ok(lines.some((line) => /^Still open: Whether one user can open another user's information/.test(line)), lines.join("\n"));
  assert.ok(lines.some((line) => /^Didn't finish: Title of transport\.tls\./.test(line)), lines.join("\n"));
});

check("the engine's long lines about the same gaps are not repeated", () => {
  const lines = [
    "29 checks could not be completed on 26 pages. They are listed as unchecked rather than counted as passing.",
    "1 check(s) could not complete. They are listed as unchecked rather than counted as passing.",
    "3 pages are closed to visitors who are not signed in (HTTP 401 or 403). What is behind the sign-in was not checked.",
    "Not tested, because the scan had no test account for it: Access-control testing.",
    "These need a person or a test environment and can't be settled from outside: Webhook signature.",
    "These can only be answered on the server: nginx version.",
    "1 address lies outside the verified scope and was left alone.",
    "2 addresses have no page of their own: missing, or a way to another address.",
    "These checks were available but not authorised for this scan: x",
  ];
  assert.deepEqual(assessmentFromReport(withGaps([], { limitations: [...lines, "Checks were non-destructive."] })).coverage.limits, ["Checks were non-destructive."]);
});

check("a flaw that depends on a setting is listed as a question, once", () => {
  const verify = (location) => gap("cve.cve-2023-44487", "server", { title: "Verify: CVE-2023-44487 may apply to nginx 1.18.0 (HTTP/2 Rapid Reset)", reason: "It applies only if HTTP/2 is on. Check this on the server.", location });
  const result = assessmentFromReport(withGaps([verify(`${SITE}/`), verify(`${SITE}/b`)]));
  assert.equal(result.unconfirmed.length, 1);
  assert.deepEqual([result.unconfirmed[0].component, result.unconfirmed[0].version, result.unconfirmed[0].id], ["nginx", "1.18.0", "CVE-2023-44487"]);
  assert.equal(result.coverage.unfinished.length, 0);
  assert.equal(result.issues.length, 1, "it isn't counted as an issue");
});

check("a page that is closed or gone never proves that an issue is fixed", () => {
  const old = assessmentFromReport(report([finding({ rule: "http.hsts.missing", at: `${SITE}/shop` })], { id: "old", pages: ["/", "/shop"] }));
  const later = (needs) => assessmentFromReport({ ...report([], { id: "new", pages: ["/", "/shop"] }), started_at: "2026-12-10T10:00:00Z", finished_at: "2026-12-10T10:05:00Z", unchecked: needs === undefined ? [] : [gap("http.hsts.missing", needs, { location: `${SITE}/shop` })] });
  const stateAfter = (needs) => compareAssessments(old, later(needs)).changes.find((change) => change.issue.ruleId === "http.hsts.missing");
  assert.equal(stateAfter(undefined).state, "resolved");
  for (const [needs, words] of [["no-page", /missing in that scan/], ["sign-in", /closed to visitors/], ["test-account", /could not settle/], [null, /could not finish/]]) {
    const change = stateAfter(needs);
    assert.notEqual(change.state, "resolved", String(needs));
    assert.match(change.reason, words);
  }
});

check("what a question needs survives saving, and nothing else does", () => {
  const saved = assessmentFromReport(withGaps(NEEDS.map((need, index) => gap(`rule.${index}`, need))));
  assert.deepEqual(readAssessment(JSON.parse(JSON.stringify(saved))).coverage.unfinished, saved.coverage.unfinished);
  const changed = JSON.parse(JSON.stringify(saved));
  changed.coverage.unfinished[0].needs = "<b>nothing</b>";
  assert.ok(!("needs" in readAssessment(changed).coverage.unfinished[0]));
});

/* ── Files ── */

const HOSTILE = "<script>alert(1)</script><img src=x onerror=alert(2)> [x](javascript:alert(3)) \u202e";
const hostileReport = () => ({
  ...report([{ ...finding({ rule: "http.hsts.missing", title: HOSTILE, summary: HOSTILE, at: `${SITE}/?q=${encodeURIComponent("<script>")}` }), description: HOSTILE, impact: HOSTILE, remediation: HOSTILE, references: ["javascript:alert(4)", "https://good.example/a"] }]),
  asset: "shop.example", unchecked: [gap("transport.tls", null, { title: HOSTILE, reason: HOSTILE }), gap("other.rule", "person", { title: HOSTILE, reason: HOSTILE })],
  limitations: [HOSTILE], attack_chains: [{ title: HOSTILE, narrative: HOSTILE, confidence: "possible", first_step: HOSTILE }],
});

check("every written report lists the pages and, apart from them, the addresses that were tried", async () => {
  const state = stateOf(assessmentFromReport(report([], { listed: true, pages: ["/", "/shop"], asked: { "*": ["/app.js"], "exposure.files": ["/.env", "https://cdn.example/x.js"] } })));
  assert.equal(state.assessment.coverage.pages.length, 2);
  const files = await written(state);
  for (const kind of ["html", "md"]) {
    const [, pages, tried] = /Pages(?:<|\n)([\s\S]*?)Other addresses that we tried([\s\S]*)/.exec(files[kind]) ?? [];
    assert.ok(pages?.includes(`${SITE}/shop`) && !pages.includes(".env"), `${kind}: ${pages}`);
    for (const line of ["https://cdn.example: /x.js", `${SITE}: /.env, /app.js`]) assert.ok(tried.includes(line), `${kind} leaves out ${line}`);
  }
  const none = await written(stateOf(assessmentFromReport(report([], { listed: true }))));
  assert.ok(!/Other addresses that we tried/.test(none.html + none.md), "no empty list");
});

check("no text from a site becomes code in a file", async () => {
  const source = hostileReport();
  const files = await written(stateOf(assessmentFromReport(source)), source);
  assert.ok(!/<script|<img|onerror=alert\(2\)>|javascript:alert\(3\)"/i.test(files.html), "the page has no script or picture");
  assert.match(files.html, /Content-Security-Policy" content="default-src 'none'/);
  assert.ok(!/(src|href)=["'](?!#|https:\/\/)/i.test(files.html), "it loads nothing and links only to https pages");
  for (const kind of ["md", "checklist", "tickets"]) {
    assert.ok(!/(?<!\\)<(script|img)/i.test(files[kind]), kind);
    assert.ok(!/(?<!\\)\]\(javascript:/i.test(files[kind]), kind);
  }
  for (const [kind, text] of Object.entries(files)) if (!["json", "sarif"].includes(kind)) assert.ok(!text.includes("\u202e"), `${kind} keeps no invisible characters`);
  assert.equal(files.csv.lastIndexOf("\ufeff"), 0, "one mark at the start, for Excel");
});

check("each file says that a result is partial, hidden in part, or made by somebody else", async () => {
  const source = { ...withGaps([gap("transport.tls", null)], { stopped_early: "the scan budget ran out" }), withheld_issues: { critical: 2, high: 1 } };
  const files = await written(stateOf(assessmentFromReport(source)), source);
  for (const kind of ["html", "md", "checklist", "tickets"]) {
    assert.match(files[kind], /partial result|This is a partial/i, `${kind} says that it is partial`);
    assert.match(files[kind], /doesn('|\\'|&#39;|&#x27;)t show/, `${kind} says that something is hidden`);
  }
  const run = JSON.parse(files.sarif).runs[0].invocations[0];
  assert.equal(run.executionSuccessful, false);
  assert.deepEqual(run.toolExecutionNotifications.map((item) => item.level), ["error", "warning", "warning"]);

  const list = readImport("package-lock.json", JSON.stringify({ name: "shop", lockfileVersion: 3, packages: { "": { name: "shop" }, "node_modules/left-pad": { version: "1.3.0" } } }));
  const imported = await written(stateOf(assessmentFromImport(list.file, null, "shop", NOW)));
  for (const kind of ["html", "md"]) {
    assert.match(imported[kind], /BugSnaps did not look at the software itself/, `${kind} says what it is made from`);
    assert.match(imported[kind], /The list has not been checked against public advisories yet\./, kind);
    assert.ok(!/needs a fix|nothing to fix|Partial result/.test(imported[kind]), `${kind} doesn't sound like a clean or finished check`);
  }
  assert.match(imported.checklist, /not been checked against public advisories/);
  const others = await written(stateOf(assessmentFromImport(readImport("r.sarif", sarif("Example Tool", [{ ruleId: "x", level: "error", text: "A problem", at: "a.js:1" }])).file, null, "shop", NOW)));
  for (const kind of ["html", "md", "checklist", "tickets"]) assert.match(others[kind], /BugSnaps did not run|read from an imported file/i, `${kind} says who ran the checks`);
});

check("a SARIF file has no guesses and no hidden values, and can be read back", async () => {
  const source = report([
    finding({ rule: "http.hsts.missing", severity: "medium", score: 5.3 }),
    finding({ rule: "guess.rule", confidence: "hypothesis" }),
    { ...finding({ rule: "exposure.env", severity: "critical", score: 9.1, title: "Settings file is public" }), evidence: [{ kind: "file", summary: "A password", detail: "hunter2-secret", redacted: true }] },
  ]);
  source.unchecked = [gap("authz.idor", "test-account"), gap("transport.tls", null)];
  const { sarif, json } = await written(stateOf(assessmentFromReport(source)), source);
  assert.ok(!sarif.includes("guess.rule") && !sarif.includes("hunter2"));
  assert.deepEqual(JSON.parse(sarif).runs[0].invocations[0].toolExecutionNotifications.map((item) => item.level), ["note", "warning"]);
  const back = readImport("scan.sarif", sarif);
  assert.deepEqual(back.file.issues.map((issue) => issue.severity).sort(), ["critical", "medium"]);
  const again = readImport("scan.json", json);
  assert.equal(again.kind, "report");
  const read = again.assessment;
  assert.deepEqual(read.counts, assessmentFromReport(source).counts);
  assert.deepEqual(read.coverage.unfinished.map((item) => item.needs ?? null), ["test-account", null]);
});

check("files have safe names, and the raw ones need the scan", async () => {
  const state = stateOf(assessmentFromReport(report([])));
  const names = await Promise.all(FILES.filter((item) => item.kind !== "pdf" && !item.raw).map(async ({ kind }) => (await resultFile(kind, state, null)).name));
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.match(name, /^bugsnaps-shop\.example-2026-12-01[-a-z]*\.(html|md|csv)$/);
  for (const asset of ["../../etc/passwd", "a b/c?d", "..", "\u202eexe.txt", "x".repeat(300)]) assert.match(fileName({ assessment: { ...state.assessment, asset } }, ".pdf"), /^bugsnaps-[a-z0-9][a-z0-9.-]{0,59}-2026-12-01\.pdf$/, asset);
  await assert.rejects(resultFile("json", state, null), /isn't kept with a saved result/);
});

/* ── Changes over time ── */

const dated = (day, findings, more = {}) => assessmentFromReport({ ...report(findings, { id: `scan-${day}`, ...more }), started_at: `2026-12-${day}T10:00:00Z`, finished_at: `2026-12-${day}T10:05:00Z` });
const some = (count, severity = "high") => Array.from({ length: count }, (_, index) => finding({ rule: `rule.${severity}.${index}`, severity, score: severity === "high" ? 8 : 5 }));

check("the course over time leaves out what can't be compared, and says so", () => {
  const trend = trendOf([dated("12", some(1)), dated("02", some(3)), dated("08", some(2), { stoppedEarly: "budget" }), dated("05", [], { checks: [] })]);
  assert.deepEqual(trend.points.map((point) => point.serious), [3, 2, 1], "oldest first");
  assert.deepEqual(trend.points.map((point) => point.partial), [false, true, false]);
  assert.match(trend.notes.join(" "), /1 result is left out, because no check finished/);
  assert.equal(trendLine(trend), "Open issues went down from 3 to 1 over 3 results.");
  assert.match(trendLine(trendOf([dated("02", some(1)), dated("03", some(4))])), /went up from 1 to 4/);
  assert.match(trendLine(trendOf([dated("02", some(1)), dated("03", some(1, "medium"))])), /stayed at 1/);
  assert.match(trendLine(trendOf([dated("02", some(1))])), /next result/);
  assert.deepEqual(trendOf([]), { points: [], notes: [] });
  assert.equal(trendOf(Array.from({ length: 12 }, (_, index) => dated(String(index + 10), []))).points.length, TREND_POINTS);
  const other = { ...dated("01", some(9)), asset: "other.example" };
  assert.deepEqual(trendOf([other, dated("12", some(1))]).points.map((point) => point.serious), [1], "another site is never mixed in");
});

check("different checks and hidden findings are named beside the course", () => {
  const trend = trendOf([dated("02", some(1), { hidden: { critical: 2 } }), dated("03", some(1), { without: ["crypto.tls"] })]);
  assert.equal(trend.points[0].hidden, 2);
  assert.match(trend.notes.join(" "), /did not all run the same checks/);
  assert.match(trend.notes.join(" "), /without showing them/);
});

check("facts about a site are not counted as issues", () => {
  const result = assessmentFromReport(report([finding({ rule: "tech.disclosure", severity: "info", score: 0 }), finding({ rule: "http.hsts.missing", severity: "medium" })]));
  assert.equal(result.issues.length, 2);
  const state = stateOf(result);
  assert.match(answerTopic("open", state).title, /^1 issue in this result$/);
  const document = reportDocument(state);
  assert.equal(document.findings.length, 1);
  assert.equal(document.observations.length, 1);
});

check("a headline never promises more than the checks can show", () => {
  const clean = stateOf(assessmentFromReport(report([])));
  assert.equal(clean.posture.level, "steady");
  const nothing = stateOf(assessmentFromReport(report([], { checks: [] })));
  assert.equal(nothing.posture.level, "unknown");
  const hidden = stateOf(assessmentFromReport(report([], { hidden: { critical: 1 } })));
  assert.equal(hidden.posture.level, "act");
  for (const { posture } of [clean, nothing, hidden]) assert.ok(!/\b(is|are) (safe|secure)\b/i.test(`${posture.title} ${posture.summary}`.replace(/(doesn't|can't|not) (prove|show|mean)( that)? [^.]{0,30}(is|are) (safe|secure)/gi, "")), posture.summary);
});

check("a comparison says since when", () => {
  const both = [finding({ rule: "http.hsts.missing" }), finding({ rule: "http.csp.missing" })];
  const comparison = compareAssessments(dated("02", both), dated("12", both.slice(1)));
  assert.match(sinceWhen(comparison), /2 December 2026/);
  const document = reportDocument(stateOf(dated("12", both.slice(1)), { comparison }));
  assert.match(document.changes.since, /2 December 2026/);
  assert.equal(document.changes.groups.find((group) => group.state === "resolved").items.length, 1);
});

/* ── What the engine remarks about a scan ── */

/** As the engine writes them (scanner/runner.py and its plugins), with a word that the plain version must have. Null: said elsewhere. */
const ENGINE_REMARKS = [
  ["Vulnerability intelligence is from a snapshot taken 2026-09-22 (28 advisories, 21 known-exploited, 26 EPSS scores). Advisories last synchronized: unknown; KEV last fetched: unknown; EPSS scores dated: unknown. Advisory corpus coverage is partial; a recent sync does not establish a complete baseline.", /28 published flaws from 22 September 2026.*others can be missing/, true],
  ["Advisory coverage is incomplete or unknown, or a source is stale or of unknown age. Review the intelligence provenance before relying on this section.", null],
  ["CORS was read from the response as delivered. Origin-reflection misconfigurations need an active probe and were not tested.", null],
  ["Surface coverage: 49 of 51 discovered routes have a completed check; 6 parameters have instrumented completed checks; other parameter testing is not measured.", /49 of the 51 addresses/, true],
  ["12 pages in a row gave no usable answer, and a page that had answered before did not answer either. The rest of the scan was left out, to not load the site further.", /^12 pages in a row/, true],
  ["The start page could be read when the scan began and was refused at the end. It answers HTTP 403. A firewall may have blocked the scanner part-way.", /firewall/, true],
  ["The scan budget ended while establishing test identities.", /ran out of time/, true],
  ["2 test identity/identities were supplied, but this scan is authorised for the passive tier only. Logging in requires the active-safe tier, so no authorization testing was performed.", /no permission to sign in/, true],
  ["Test identity 'buyer' was unavailable: The login answered HTTP 401.", /"buyer" could not be used.*HTTP 401/, true],
  ["Signed in as buyer, seller using operator-supplied test accounts. One login attempt per account; no credential was retried.", /buyer, seller/, false],
  ["Authenticated discovery for test identity buyer: 14 reads; crawl completed within configured depth", /Signed in as buyer, the scan read 14 pages\.$/, false],
  ["3 cross-identity comparison(s) were made using GET only. No record was created, modified or deleted.", /3 pages were opened with different test accounts/, false],
  ["Each logout test used a second, disposable session created for it and ended only that session. No other session and no application record was affected.", /Signing out was tested/, false],
  ["Password-reset and multi-factor workflows were NOT tested: doing so requires receiving mail and second factors, which this scanner does not do.", /were not tested/, true],
  ["Passive JWT observations are analyst leads. Server acceptance, signature validity and independent lifetime enforcement were not tested.", /was not tested/, true],
  ["https://db.example/storage: anonymous bucket metadata listing is readable; this does not prove private object exposure.", /https:\/\/db\.example\/storage/, true],
  ["This server answers unknown paths with HTTP 200 rather than 404, so every result below was confirmed by inspecting content.", /addresses that don't exist/, false],
  ["Browser workflow used guarded read-only navigation; state-changing actions were not executed.", /Nothing on your site was changed/, false],
  ["1 passage written by the AI model did not match the findings and was left out.", /1 passage from the AI model/, false],
  ["The AI model gave no usable text for this scan. The summary was written by fixed rules from the findings.", /no usable text/, false],
  ["AI assessment reasoning was unavailable for this scan.", /could not be reached/, false],
];

check("each remark of the engine is kept, and said plainly where it limits the result", () => {
  const jargon = /\b(CORS|JWTs?|corpus|provenance|probe|advisory|identit(y|ies)|operator|tier|crawl|budget|endpoints?|routes?|parameters?|GET|instrumented)\b/;
  for (const [text, words, limits] of ENGINE_REMARKS) {
    const assessment = assessmentFromReport({ ...withGaps([]), limitations: [], notes: [text] });
    assert.deepEqual(assessment.notes, [text], "a developer still finds the original");
    const plain = remarksOf(assessment);
    if (!words) { assert.deepEqual(plain, { limits: [], others: [] }, text); continue; }
    const [line, ...more] = plain[limits ? "limits" : "others"];
    assert.ok(line, `not said: ${text}`);
    assert.match(line, words);
    assert.ok(!jargon.test(line), `${jargon.exec(line)?.[0]} in: ${line}`);
    assert.equal(more.length, 0);
    const doc = reportDocument(stateOf(assessment));
    assert.equal(doc.limits.lines.includes(line), limits, "limits stand with the limits");
    if (line !== text) assert.ok(doc.appendix.notes.includes(text), "the original is in the appendix");
  }
});

check("a page that doesn't name its software counts only when no page does", () => {
  const silent = "No server or framework could be identified from the response, so no version-based vulnerability matching was possible.";
  const plain = (notes) => remarksOf(assessmentFromReport({ ...withGaps([]), limitations: [], notes }));
  assert.match(plain([silent]).limits[0], /doesn't say which server software/);
  assert.ok(!plain([silent, ENGINE_REMARKS[0][0]]).limits.some((line) => /doesn't say which/.test(line)));
  const open = ["a", "b"].map((page) => `${SITE}/${page} is public - an unauthenticated request receives the same content - so no authorization boundary was tested there.`);
  assert.deepEqual(plain(open).others, ["2 pages open for everybody, so there was nothing to compare between accounts there."]);
  assert.deepEqual(plain(["Something that a later engine says."]).others, ["Something that a later engine says."], "nothing is lost");
});

check("the engine's method and limits are said plainly, and its original stays", () => {
  const sent = "Checks were non-destructive. Input submitted: a sign-in for each operator-supplied test account, attempted once per account; and crafted but non-destructive values in query parameters. No record was created, modified or deleted.";
  const active = assessmentFromReport({ ...withGaps([]), limitations: [sent, "2 issues (1 critical, 1 high) were found but are not detailed in this report, because the account's plan does not include those severities."] });
  assert.deepEqual(active.coverage.limits, [sent], "what the plan hides has a line of its own");
  assert.match(remarksOf(active).limits[0], /harmless test values, signed in with your test accounts/);
  const passive = assessmentFromReport({ ...withGaps([]), limitations: ["Only passive, non-destructive checks were performed. No input was submitted, no state was changed, and no vulnerability was exploited."] });
  assert.match(remarksOf(passive).limits[0], /only read pages/);
});

check("only accounts that could sign in are called signed in", () => {
  const signedIn = (more) => assessmentFromReport({ ...withGaps([]), ...more }).facts.find((fact) => fact.label === "Signed in as").value;
  const identities = { count: 3, identities: [{ id: "anonymous", anonymous: true, role: "anonymous" }, { id: "a", anonymous: false, role: "user" }, { id: "b", anonymous: false, role: "user" }] };
  assert.equal(signedIn({ identities, sessions: { established: [{ identity: "a" }], failed: [{ identity: "b", reason: "HTTP 401" }] } }), "1 test account. 1 test account could not sign in.");
  assert.match(signedIn({ identities, sessions: { established: [], failed: [{ identity: "a", reason: "x" }, { identity: "b", reason: "x" }] } }), /^Nobody\..*2 test accounts could not sign in\.$/);
  assert.match(signedIn({}), /^Nobody\./);
});

/* ── Words ── */

check("each kind of weakness has a name without technical terms", () => {
  assert.deepEqual(Object.keys(PLAIN_AREAS).sort(), [...ENGINE_AREAS].sort());
  const jargon = /\b(XSS|CSRF|CORS|SSRF|JWTs?|HTTP|OTP|APIs?|cross-site|cross-origin|request forgery|traversal|webhooks?|payloads?|endpoints?|authentication|session management|parameters?|probes?)\b/i;
  for (const [id, { title, limit }] of Object.entries(PLAIN_AREAS)) assert.ok(!jargon.test(`${title} ${limit}`), `${id}: ${jargon.exec(`${title} ${limit}`)?.[0]}`);
});

check("each combined risk of the engine has a plain version that claims no attack", () => {
  assert.deepEqual([...PLAIN_TOGETHER].sort(), [...ENGINE_CHAINS].sort());
  const jargon = /\b(XSS|CSRF|CORS|CSP|HSTS|SQLi?|SSRF|TLS|APIs?|IDOR|payloads?|endpoints?|session hijack\w*|exfiltrat\w+|vulnerabilit\w+|credentials?)\b/;
  for (const id of PLAIN_TOGETHER) {
    const plain = togetherOf({ id, links: [], title: "Engine title", narrative: "Engine story.", confidence: "possible", first_step: "Engine step" });
    const words = `${plain.title} ${plain.story} ${plain.first}`;
    assert.ok(!jargon.test(words), `${id}: ${jargon.exec(words)?.[0]}`);
    assert.ok(!/\b(will be|was|has been) (hacked|stolen|attacked)\b/i.test(words), id);
    assert.equal(plain.technical.title, "Engine title");
  }
  assert.deepEqual(togetherOf({ id: "chain.new", links: [], title: "A", narrative: "B", confidence: "possible" }), { title: "A", story: "B", first: null, technical: null });
  assert.equal(togetherOf({ id: "toString", links: [], title: "A", narrative: "B", confidence: "possible" }).title, "A");
});

check("advisory texts lose their formatting and keep their words", () => {
  assert.equal(fromMarkdown("### Impact\nSee [the **notes**](https://a.example/x) and `__proto__`.\n\n\n\n```js\nrun()\n```"), "Impact:\nSee the notes and `__proto__`.\n\nrun()");
  assert.equal(fromMarkdown("![a picture](https://tracker.example/pixel.png)"), "a picture");
  assert.ok(!safeText(fromMarkdown("[click](javascript:alert(1))"), 200).includes("javascript:"));
  const start = Date.now();
  fromMarkdown("[".repeat(200_000)); fromMarkdown("**".repeat(100_000)); fromMarkdown("#".repeat(200_000));
  assert.ok(Date.now() - start < 1000, "long nonsense takes no time");
  assert.equal(isClassified(79), true);
  for (const none of [null, undefined, 0, 999_999]) assert.equal(isClassified(none), false);
});

check("a date is the same everywhere and names its zone", () => {
  // A fresh copy: the zone is kept for the whole module.
  const dates = loadTs()(`${at}/dates.ts`);
  const late = "2026-12-01T20:30:00Z";
  assert.equal(dates.longDate(late), "1 December 2026");
  assert.equal(dates.longDateTime(late), "1 December 2026, 20:30");
  assert.equal(dates.zoneName(late), "UTC");
  dates.setTimeZone("Asia/Kolkata");
  assert.equal(dates.longDateTime(late), "2 December 2026, 02:00");
  assert.match(dates.zoneName(late), /GMT\+5:30|IST/);
  dates.setTimeZone("Not/AZone"); dates.setTimeZone(undefined);
  assert.equal(dates.longDate(late), "2 December 2026", "a zone that nobody knows changes nothing");
  for (const bad of [null, undefined, "", "yesterday"]) assert.equal(dates.longDate(bad), "an unknown date");
});

(async () => {
  let failed = 0;
  for (const [name, run] of checks) {
    try { await run(); console.log(`ok    ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 14).join("\n      ")}`); }
  }
  console.log(`\n${checks.length - failed} of ${checks.length} checks passed.`);
  process.exitCode = failed ? 1 : 0;
})();
