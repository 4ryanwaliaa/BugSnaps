/* Regression checks for the set-up form, what it sends, and one corrected conclusion of older engines.
 * Run: node scripts/check-assessments.cjs. Uses no real accounts or requests.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const plain = (value) => JSON.parse(JSON.stringify(value));
const marker = (name) => Object.assign(() => {}, { displayName: name });
const jsx = (type, props, key) => ({ type, props: props ?? {}, key });
const nodes = (tree) => !tree || typeof tree !== "object" ? [] : Array.isArray(tree)
  ? tree.flatMap(nodes) : [tree, ...nodes(tree.props?.children)];
const text = (tree) => Array.isArray(tree) ? tree.map(text).join(" ") : tree && typeof tree === "object"
  ? text(tree.props?.children) : tree == null || tree === false ? "" : String(tree);
let active;
const react = {
  useState(initial) {
    const view = active, i = view.cursor++;
    view.hooks[i] ??= { value: typeof initial === "function" ? initial() : initial };
    return [view.hooks[i].value, (value) => { view.hooks[i].value = typeof value === "function" ? value(view.hooks[i].value) : value; }];
  },
  useMemo: (fn) => fn(),
  useRef(initial) {
    const view = active, i = view.cursor++;
    view.hooks[i] ??= { current: initial };
    return view.hooks[i];
  },
  useEffect(fn) {
    const view = active, i = view.cursor++;
    if (!view.hooks[i]) { view.hooks[i] = {}; view.effects.push(fn); }
  },
};
function loader(modules = {}) {
  const cache = new Map();
  function resolveLocal(rel) {
    for (const suffix of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      const candidate = `${rel}${suffix}`;
      const full = path.join(root, candidate);
      if (fs.existsSync(full) && fs.statSync(full).isFile()) return candidate;
    }
    throw new Error(`Missing local dependency: ${rel}`);
  }
  function load(relative) {
    if (cache.has(relative)) return cache.get(relative).exports;
    const module = { exports: {} }; cache.set(relative, module);
    const code = ts.transpileModule(fs.readFileSync(path.join(root, relative), "utf8"), {
      fileName: relative,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    vm.runInNewContext(code, { module, exports: module.exports, URL, URLSearchParams, console,
      require(id) {
        if (id in modules) return modules[id];
        if (id.startsWith("@/")) return load(resolveLocal(id.slice(2)));
        if (id.startsWith(".")) return load(resolveLocal(path.relative(root, path.resolve(path.dirname(path.join(root, relative)), id))));
        throw new Error(`Unexpected test dependency: ${id}`);
      },
    }, { filename: relative });
    return module.exports;
  }
  return load;
}
function runner(component) {
  return { hooks: [], cursor: 0, effects: [], tree: null,
    render() { active = this; this.cursor = 0; this.tree = component({}); active = null; for (const f of this.effects.splice(0)) f(); return this.tree; },
  };
}
function wizard(engine = {}) {
  const calls = [], redirects = [];
  class ApiError extends Error { constructor(message, status, kind) { super(message); this.status = status; this.kind = kind; } }
  const modules = {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "fragment" },
    "next/navigation": { useSearchParams: () => new URLSearchParams({ target: "myrecon.xyz" }), useRouter: () => ({ push: (url) => redirects.push(url) }) },
    "next/link": { default: marker("Link") },
    "lucide-react": { ArrowRight: marker("ArrowRight"), Check: marker("Check"), Copy: marker("Copy"), Loader2: marker("Loader2"), Play: marker("Play"), ShieldCheck: marker("ShieldCheck") },
    "@/lib/utils": { cn: (...values) => values.flat().filter(Boolean).join(" ") },
    "@/components/mypentest/app/auth": { useAuth: () => ({ status: "signed-in", user: { email: "fixture@example.test", emailVerified: true } }) },
    "@/components/mypentest/app/buy-scans": { BuyScans: marker("BuyScans") },
    "@/components/mypentest/app/prove-ownership": { ProveOwnership: marker("ProveOwnership"), RECHECK_LIMIT: 45 },
    "@/lib/plans": { PACK_ID: "plus" },
    "@/components/mypentest/app/ui": { Notice: marker("Notice"), Panel: marker("Panel"), inputClass: "input", buttonClass: { primary: "primary", secondary: "secondary", small: "small" } },
    "@/components/mypentest/app/shared-host-notice": { SharedHostNotice: marker("SharedHostNotice") },
    "@/components/mypentest/app/test-accounts": { TestAccounts: marker("TestAccounts") },
    "@/lib/mypentest/api": { ApiError, scanQuota: () => null, api: {
      state: async () => ({ dns_verification: true, ...engine }),
      claimDomain: async (body) => { calls.push({ kind: "claim", body }); return { authorization: { id: "verified-fixture", asset: body.asset, status: "valid", tier_ceiling: body.tier }, challenge: {} }; },
      startScan: async (body) => { calls.push({ kind: "start", body }); return { scan_id: "fixture-scan" }; },
    } },
  };
  const NewAssessment = loader(modules)("components/mypentest/app/new-assessment.tsx").NewAssessment;
  const view = runner(NewAssessment); view.render();
  return { view, calls, redirects,
    checkbox: (label) => nodes(view.tree).find((n) => n.props.label === label),
    accounts: () => nodes(view.tree).find((n) => n.type?.displayName === "TestAccounts"),
    claim: async () => { await nodes(view.tree).find((n) => n.type === "form").props.onSubmit({ preventDefault() {} }); view.render(); },
    start: async () => { await nodes(view.tree).find((n) => n.type === "button" && /^(Start the scan|Starting…)$/.test(text(n).trim())).props.onClick(); view.render(); },
  };
}
const load = loader();
const { buildTestAccounts } = load("lib/mypentest/test-accounts.ts");
const account = () => ({ username: "", password: "", owns: "", session: "", sessionKind: "bearer" });
const form = () => ({ mode: "session", host: "myrecon.xyz", loginUrl: "", encoding: "form", userField: "email", passField: "password", tokenPath: "", a: account(), b: account(), raw: "" });
function accountChecks() {
  const empty = form(); assert.equal(buildTestAccounts(empty).identities, null);
  const session = form(); session.a.session = "Bearer fixture-firebase-id-token"; session.a.owns = "https://myrecon.xyz/api/test-record";
  let built = plain(buildTestAccounts(session));
  assert.equal(built.error, null);
  assert.deepEqual(built.identities.identities[1], { id: "account-a", role: "user", host: "myrecon.xyz", header: { Authorization: "Bearer fixture-firebase-id-token" }, owns: [session.a.owns] });
  assert.equal(built.identities.identities.length, 2, "one session plus anonymous is valid; no password required");
  session.b.session = "test-session=fixture-cookie"; session.b.sessionKind = "cookie";
  assert.equal(plain(buildTestAccounts(session)).identities.identities[2].cookie, session.b.session);
  assert.ok(buildTestAccounts({ ...session, host: "https://myrecon.xyz/" }).error, "session host must be exact");
  assert.ok(buildTestAccounts({ ...session, a: { ...session.a, session: "bad\nheader" } }).error);
  assert.ok(buildTestAccounts({ ...session, b: { ...session.b, session: "", owns: "https://myrecon.xyz/b" } }).error, "partially entered account cannot disappear silently");
  const login = form(); login.mode = "login"; login.loginUrl = "https://myrecon.xyz/login"; login.a.username = "fixture-user"; login.a.password = "fixture-password";
  built = plain(buildTestAccounts(login)); assert.equal(built.error, null); assert.ok(built.identities.identities[1].login);
  assert.equal(built.identities.identities[1].header, undefined, "login mode cannot reuse hidden session values");
  login.b.username = "unfinished"; assert.ok(buildTestAccounts(login).error);
  const json = form(); json.mode = "json"; json.raw = '{"identities": []}'; assert.ok(buildTestAccounts(json).error);
}
const { soundChains } = load("lib/mypentest/report-presentation.ts");
const { assessmentFromReport } = load("lib/mypentest/assurance/model.ts");
function reportChecks() {
  const pub = { fingerprint: "public", rule_id: "secret.google-api-key", confidence: "informational", severity: "info", evidence: [{ kind: "public-credential", summary: "Firebase client config" }] };
  const secret = { fingerprint: "private", rule_id: "secret.stripe-secret-key", confidence: "confirmed", severity: "high", evidence: [{ kind: "secret", summary: "Secret credential" }] };
  const chain = { id: "chain.live-credential", links: ["public"], title: "Provider account abuse", narrative: "Public key permits billable misuse.", first_step: "Rotate the key" };
  const fixture = { scan_id: "fixture", asset: "myrecon.xyz", started_at: "2026-10-09T00:00:00Z", clusters: [], findings: [pub], attack_chains: [chain], plugins_run: [], unchecked: [], limitations: [], notes: ["A remark of the engine."] };
  const removed = (report) => soundChains(report).removed;
  const original = JSON.stringify(fixture);
  assert.equal(removed(fixture), 1);
  const shown = assessmentFromReport(fixture);
  assert.equal(JSON.stringify(fixture), original, "reading a report never changes it");
  assert.equal(shown.chains.length, 0);
  assert.ok(shown.notes.some((line) => /linked a key that is meant to be public.*left out/.test(line)), "the correction is said, not made in silence");
  assert.ok(shown.notes.includes("A remark of the engine."));
  assert.ok(!JSON.stringify(shown).includes(chain.narrative));
  assert.equal(removed({ ...fixture, findings: [pub, secret], attack_chains: [{ ...chain, links: ["public", "private"] }] }), 0, "real secret in chain must preserve it");
  assert.equal(removed({ ...fixture, attack_chains: [{ ...chain, links: ["missing"] }] }), 0, "unresolved links cannot prove public-only");
  assert.equal(removed({ ...fixture, attack_chains: [{ ...chain, links: [] }] }), 0, "no links cannot prove it either");
  const privateOnly = { ...fixture, findings: [secret], attack_chains: [{ ...chain, links: ["private"] }] };
  assert.equal(removed(privateOnly), 0);
  assert.ok(!assessmentFromReport(privateOnly).notes.some((line) => /left out/.test(line)));
  const legacyServiceRole = { ...secret, rule_id: "secret.supabase-service-role", severity: "critical", evidence: [{ kind: "public-credential", summary: "Legacy evidence kind" }] };
  assert.equal(removed({ ...privateOnly, findings: [legacyServiceRole] }), 0, "legacy service-role secret keeps its chain despite misleading evidence kind");
  assert.equal(removed({ ...privateOnly, findings: [{ ...legacyServiceRole, confidence: "informational" }] }), 0, "service-role key is never public client configuration");
  const other = { id: "chain.other", title: "Other path", narrative: "Other supported inference", links: ["other"], first_step: "Fix other" };
  assert.deepEqual(plain(soundChains({ ...fixture, attack_chains: [chain, other] })), { chains: [other], removed: 1 }, "only the wrong one goes");
  assert.deepEqual(plain(soundChains({ asset: "x" })), { chains: [], removed: 0 }, "a report without these lists");
}
async function wizardChecks() {
  const passive = wizard(); await passive.claim(); await passive.start();
  assert.equal(passive.calls[0].body.tier, "passive");
  assert.equal(passive.calls[1].body.identities, undefined);
  const active = wizard();
  active.checkbox("Safe active checks (no target login needed)").props.onChange(true); active.view.render(); await active.claim();
  assert.equal(active.calls[0].body.tier, "active-safe");
  assert.equal(active.accounts(), undefined, "test logins are an independent optional setting");
  await active.start(); assert.equal(active.calls[1].body.identities, undefined);
  assert.equal(active.redirects.length, 1, "anonymous safe active assessment starts normally");
  const auth = wizard(); auth.checkbox("Safe active checks (no target login needed)").props.onChange(true); auth.view.render(); await auth.claim();
  auth.checkbox("Add authenticated testing (optional)").props.onChange(true); auth.view.render(); await auth.start();
  assert.equal(auth.calls.filter((c) => c.kind === "start").length, 0, "selected authenticated testing cannot silently run anonymously");
  const identityFixture = { identities: [{ id: "fixture", host: "myrecon.xyz", header: { Authorization: "Bearer fixture-session" } }] };
  auth.accounts().props.onChange({ identities: identityFixture, error: null }); auth.view.render(); await auth.start();
  assert.deepEqual(plain(auth.calls.find((c) => c.kind === "start").body.identities), identityFixture);
  auth.checkbox("Add authenticated testing (optional)").props.onChange(false); auth.view.render(); await auth.start();
  assert.equal(auth.calls.filter((c) => c.kind === "start").at(-1).body.identities, undefined, "turning it off excludes remembered credentials");
  auth.checkbox("Add authenticated testing (optional)").props.onChange(true); auth.view.render(); await auth.start();
  assert.equal(auth.calls.filter((c) => c.kind === "start").length, 2, "turning it back on cannot submit stale credentials");
}
/** A model gets facts about a site only when the engine names one and the owner ticks the box. */
async function summaryChecks() {
  const started = async (engine, answer) => {
    const setup = wizard(engine);
    await new Promise(setImmediate); setup.view.render(); await setup.claim();
    const box = nodes(setup.view.tree).find((n) => /\bAI\b/.test(n.props.label ?? ""));
    if (box) { assert.equal(Boolean(box.props.checked), false, "the box starts unticked"); if (answer) { box.props.onChange(true); setup.view.render(); } }
    await setup.start();
    return { box, body: setup.calls.find((c) => c.kind === "start").body };
  };
  const none = await started({}, true);
  assert.equal(none.box, undefined, "no model, no question");
  assert.ok(!("ai_summary" in none.body));
  const silent = await started({ ai_model: "fixture-model" }, false);
  assert.ok(silent.box && silent.box.props.hint.includes("fixture-model"), "the form names the model");
  assert.ok(!("ai_summary" in silent.body), "not ticked, not sent");
  assert.equal((await started({ ai_model: "fixture-model" }, true)).body.ai_summary, true);
}
async function main() {
  accountChecks(); reportChecks(); await wizardChecks(); await summaryChecks();
  console.log("PASS: anonymous active-safe setup, optional auth gating, Firebase/cookie session payloads, partial-account validation, consent before an AI model is used, public-only legacy correction, mixed-secret controls, and immutable original reports.");
  const index = process.argv.indexOf("--report");
  if (index >= 0) {
    const source = JSON.parse(fs.readFileSync(process.argv[index + 1], "utf8"));
    const before = JSON.stringify(source), shown = assessmentFromReport(source);
    assert.equal(JSON.stringify(source), before);
    console.log(JSON.stringify({ historical_report: {
      issues: shown.issues.length,
      combined_risks_before: source.attack_chains?.length ?? 0,
      combined_risks_shown: shown.chains.length,
      public_credential_links_removed: soundChains(source).removed,
    } }));
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
