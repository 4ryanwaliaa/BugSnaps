/* Checks the scan page from start to end with a pretend engine: how it waits,
 * what it says when a scan fails, disappears or can't be reached, and what a
 * plan hides. Also the browser's side of the engine's API.
 *
 *   node scripts/check-assessment-ui.cjs
 *
 * No network, no account and no real scan.
 */
const assert = require("node:assert/strict");
const { loadTs } = require("./load-ts.cjs");

/* ── A small stand-in for React: hooks, effects and plain elements ── */

let active = null;
const same = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, i) => Object.is(item, b[i]));
const slot = (make) => { const view = active; const index = view.cursor++; view.hooks[index] ??= make(); return view.hooks[index]; };
const react = {
  useState(initial) {
    const hook = slot(() => ({ value: typeof initial === "function" ? initial() : initial }));
    return [hook.value, (next) => { hook.value = typeof next === "function" ? next(hook.value) : next; }];
  },
  useRef: (initial) => slot(() => ({ current: initial })),
  useMemo(run, deps) {
    const hook = slot(() => ({}));
    if (!same(hook.deps, deps)) Object.assign(hook, { value: run(), deps });
    return hook.value;
  },
  useEffect(run, deps) {
    const view = active;
    const hook = slot(() => ({}));
    if (hook.deps && same(hook.deps, deps)) return;
    hook.deps = deps;
    view.effects.push(() => { hook.cleanup?.(); hook.cleanup = run(); });
  },
};
const jsx = (type, props, key) => ({ type, props: props ?? {}, key });
const runtime = { jsx, jsxs: jsx, Fragment: "fragment" };
/** A part of the page that is not under test. It is only looked for, never drawn. */
const part = (name) => Object.assign(() => null, { displayName: name });
const parts = (...names) => Object.fromEntries(names.map((name) => [name, part(name)]));

const expand = (tree) => {
  if (Array.isArray(tree)) return tree.map(expand);
  if (!tree || typeof tree !== "object") return tree;
  return typeof tree.type === "function" && !tree.type.displayName ? expand(tree.type(tree.props)) : tree;
};
const nodes = (tree) => {
  const drawn = expand(tree);
  if (Array.isArray(drawn)) return drawn.flatMap(nodes);
  return drawn && typeof drawn === "object" ? [drawn, ...nodes(drawn.props.children)] : [];
};
const text = (tree) => {
  const drawn = expand(tree);
  if (Array.isArray(drawn)) return drawn.map(text).join("");
  if (drawn && typeof drawn === "object") return `${drawn.props.title ? `${drawn.props.title} ` : ""}${text(drawn.props.children)} `;
  return drawn == null || typeof drawn === "boolean" ? "" : String(drawn);
};
const words = (tree) => text(tree).replace(/\s+/g, " ").trim();
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(setImmediate); };

function mount(component, props = {}) {
  const view = {
    hooks: [], effects: [],
    render() {
      active = view; view.cursor = 0;
      view.tree = component(props);
      active = null;
      for (const effect of view.effects.splice(0)) effect();
      return view;
    },
    async settled() { await settle(); return view.render(); },
    find: (name) => nodes(view.tree).find((node) => node.type?.displayName === name),
    links: () => nodes(view.tree).filter((node) => node.type?.displayName === "Link" || node.type === "a").map((node) => [words(node.props.children), node.props.href]),
    get words() { return words(view.tree); },
    leave() { for (const hook of view.hooks) hook?.cleanup?.(); },
  };
  return view.render();
}

/** Time that only passes when a check says so. */
function clock() {
  let next = 1;
  const waiting = new Map();
  return {
    setTimeout: (run, ms) => { waiting.set(next, { run, ms }); return next++; },
    clearTimeout: (id) => { waiting.delete(id); },
    get waits() { return [...waiting.values()].map((item) => item.ms); },
    async pass() {
      const due = [...waiting.values()];
      waiting.clear();
      for (const { run } of due) run();
      await settle();
    },
  };
}

const icons = new Proxy({}, { get: (_, name) => part(String(name)), has: () => true });
/** What every component gets instead of the real packages. */
const shared = {
  react, "react/jsx-runtime": runtime, "lucide-react": icons, "next/link": { __esModule: true, default: part("Link") },
  "@/lib/utils": { cn: (...names) => names.flat().filter(Boolean).join(" ") },
};
const checks = [];
const check = (name, run) => checks.push([name, run]);

/* ── The scan page ── */

const SCAN = "scan_a1b2c3d4e5f6";
const job = (state, more = {}) => ({ id: SCAN, asset: "shop.example", targets: [], state, phase: state, progress: "", checks_done: 1, checks_total: 10, error: null, ...more });
const REPORT = { scan_id: SCAN, asset: "shop.example", clusters: [], findings: [] };

/** Opens the page. The engine gives each answer once, and repeats the last one. */
async function open(answers, { id = SCAN, saved = [] } = {}) {
  const time = clock();
  const asked = [];
  const queue = [...answers];
  const load = loadTs({
    ...shared,
    "next/navigation": { useSearchParams: () => new URLSearchParams(id ? { id } : {}) },
    "@/lib/firebase-auth": { idToken: async () => "test-token" },
    "@/components/mypentest/app/ui": { ...parts("Notice"), buttonClass: {} },
    "@/components/mypentest/result/history": { useHistory: () => ({ entries: saved }) },
    "@/components/mypentest/app/progress": parts("AssessmentProgress"),
    "@/components/mypentest/app/result-view": parts("ResultView"),
  }, {
    setTimeout: time.setTimeout, clearTimeout: time.clearTimeout,
    fetch: async (url) => {
      asked.push(url);
      const answer = queue.length > 1 ? queue.shift() : queue[0];
      if (answer instanceof Error) throw answer;
      const [status, body] = Array.isArray(answer) ? answer : [200, answer];
      return { ok: status < 400, status, json: async () => body };
    },
  });
  const view = await mount(load("components/mypentest/app/assessment.tsx").Assessment).settled();
  return { view, time, asked, async later() { await time.pass(); return view.render(); } };
}

const GONE = [404, { error: "No such scan." }];

check("a scan is watched until its result is there, and then left alone", async () => {
  const { view, time, asked, later } = await open([job("queued"), job("running", { checks_done: 4 }), job("done", { report: REPORT })]);
  assert.equal(asked[0], `/mypentest/api/scans/${SCAN}`);
  assert.equal(view.find("AssessmentProgress").props.job.state, "queued");
  await later();
  assert.equal(view.find("AssessmentProgress").props.job.checks_done, 4);
  await later();
  assert.equal(view.find("ResultView").props.report, REPORT);
  assert.equal(view.find("AssessmentProgress"), undefined);
  assert.deepEqual(time.waits, [], "a finished scan isn't asked for again");
  assert.equal(asked.length, 3);
});

check("a result that is gone is not called a lost scan", async () => {
  const { view, time } = await open([GONE]);
  assert.match(view.words, /This result is no longer here/);
  assert.match(view.words, /deletes every result 24 hours after the scan/);
  assert.ok(!/lost|failed|secure/i.test(view.words));
  assert.deepEqual(time.waits, []);
});

check("a scan that disappears while it runs says so, and says nothing about the site", async () => {
  const { view, later } = await open([job("running"), GONE]);
  await later();
  assert.match(view.words, /This scan was lost.*restarted while your scan was running.*says nothing about your site/);
  assert.equal(view.find("AssessmentProgress"), undefined, "no progress bar for a scan that is gone");
  assert.ok(view.links().some(([label, href]) => label === "Scan shop.example again" && href.includes("shop.example")));
});

check("a copy that was kept on the device is offered when the scan is gone", async () => {
  const { view } = await open([GONE], { saved: [{ id: SCAN, asset: "shop.example" }] });
  const [, href] = view.links().find(([label]) => label === "Open the saved result");
  assert.ok(href.includes(SCAN));
  assert.ok(!(await open([GONE], { saved: [{ id: "scan_other", asset: "x" }] })).view.words.includes("You kept a copy"));
});

check("a failed scan shows its reason and number, and is not a clean result", async () => {
  const { view, time } = await open([job("failed", { error: "The site stopped answering.", error_reference: "e-1234" })]);
  assert.match(view.words, /The scan did not finish The site stopped answering\. There is no result, so this says nothing about your site\./);
  assert.match(view.words, /e-1234/);
  assert.equal(view.find("ResultView"), undefined);
  assert.deepEqual(time.waits, []);
  assert.match((await open([job("failed")])).view.words, /because of an error on our side/);
});

check("a scan that was stopped early has no report", async () => {
  const { view, time } = await open([job("stopped")]);
  assert.match(view.words, /Stopped before testing began.*there is no report/);
  assert.deepEqual(time.waits, []);
});

check("a scan that says done without a result isn't shown as an empty result", async () => {
  const { view } = await open([job("done")]);
  assert.match(view.words, /This result is no longer here/);
  assert.equal(view.find("ResultView"), undefined);
});

check("a broken connection keeps the last state and keeps trying", async () => {
  const { view, time, later } = await open([job("running", { checks_done: 7 }), new TypeError("Failed to fetch"), [503, { error: "The engine is starting." }], job("done", { report: REPORT })]);
  await later();
  assert.match(view.words, /No connection to the scan server.*We keep trying/);
  assert.equal(view.find("AssessmentProgress").props.job.checks_done, 7);
  assert.deepEqual(time.waits, [3000], "slower while nothing answers");
  await later();
  assert.match(view.words, /The engine is starting/);
  await later();
  assert.ok(view.find("ResultView"));
  assert.ok(!view.words.includes("No connection"));
});

check("a refusal is shown once and not repeated", async () => {
  const { view, time, asked } = await open([[403, { error: "Verify your email address first." }]]);
  assert.match(view.words, /Couldn't load this assessment Verify your email address first\./);
  assert.ok(!view.words.includes("We keep trying"));
  assert.deepEqual(time.waits, []);
  assert.equal(asked.length, 1);
});

check("the result shows at once, and the page follows the report email", async () => {
  const done = (email_status) => job("done", { report: REPORT, email_status });
  const { view, time, later } = await open([done("pending"), done("sent")]);
  assert.ok(view.find("ResultView"));
  assert.match(view.words, /Emailing the report/);
  await later();
  assert.match(view.words, /The report was emailed to your account/);
  assert.deepEqual(time.waits, []);

  const refused = await open([done("not sent: the mail server refused it")]);
  assert.match(refused.view.words, /The report email wasn't sent the mail server refused it/);

  const slow = await open([done("pending")]);
  for (let i = 0; i < 30 && slow.time.waits.length; i++) await slow.later();
  assert.ok(slow.asked.length <= 10, "it doesn't ask for ever");
});

check("nothing is asked after the page is left, or without a scan", async () => {
  const { view, time, asked } = await open([job("running")]);
  view.leave();
  await time.pass();
  assert.equal(asked.length, 1);
  const none = await open([GONE], { id: "" });
  assert.match(none.view.words, /No assessment specified/);
  assert.equal(none.asked.length, 0);
});

/* ── What the plan hides ── */

function result(report, props = {}) {
  const load = loadTs({
    ...shared,
    "@/components/mypentest/app/ui": { ...parts("Notice"), buttonClass: {} },
    "@/components/mypentest/app/buy-scans": parts("BuyScans"),
    "@/components/mypentest/app/use-earlier-scans": { useEarlierScans: () => ({ results: [], failed: 0 }) },
    "@/components/mypentest/result/result": parts("Result"),
  });
  return mount(load("components/mypentest/app/result-view.tsx").ResultView, { report, scanId: SCAN, ...props });
}

const base = { scan_id: SCAN, asset: "shop.example", started_at: "2026-12-27T10:00:00Z", finished_at: "2026-12-27T10:04:00Z", clusters: [], findings: [], attack_chains: [], passes: [], unchecked: [], plugins_run: ["http.headers"], limitations: [], counts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 } };

check("hidden findings are counted, never described, and only offered when paying shows them", () => {
  const view = result({ ...base, withheld_issues: { critical: 2, high: 1 } }, { unlockable: true });
  assert.match(view.words, /3 hidden issues This scan found 2 critical and 1 high issues on your site/);
  assert.ok(view.links().some(([label, href]) => /^Unlock this report · ₹199/.test(label) && href.includes(SCAN)));
  assert.match(result({ ...base, withheld_issues: { critical: 1 } }, { unlockable: true, region: "intl" }).words, /Unlock this report · US\$1\.99/);
  const later = result({ ...base, withheld_issues: { high: 1 } });
  assert.match(later.words, /This scan found 1 high issue on your site/);
  assert.ok(!later.words.includes("Unlock this report"), "nothing is sold that can't be delivered");
  assert.ok(later.links().some(([label]) => label === "See plans"));
});

check("nothing is called hidden when nothing is", () => {
  const view = result(base);
  assert.ok(!/hidden|Unlock/.test(view.words));
  assert.ok(view.find("BuyScans"));
  assert.match(result(base, { unlocked: true }).words, /Unlocked: every finding is shown in full/);
});

/* ── The dashboard ── */

async function dashboard(state, { sites = [], ready = true } = {}) {
  class ApiError extends Error { constructor(message, status, kind) { super(message); Object.assign(this, { status, kind }); } }
  const load = loadTs({
    ...shared,
    "@/lib/mypentest/api": { ApiError, api: { state: async () => { if (typeof state === "string") throw new ApiError(state, 503, "unavailable"); return state; } } },
    "@/components/mypentest/app/ui": { ...parts("Notice", "Panel", "Spinner"), buttonClass: {}, formatDate: String },
    "@/components/mypentest/app/auth": { useAuth: () => ({ status: "signed-in", user: { uid: "fixture" } }) },
    "@/components/mypentest/app/site-overview": parts("SiteOverview", "SiteRow"),
    "@/components/mypentest/app/use-sites": { useSites: () => ({ sites, reading: false, failed: 0 }) },
    "@/components/mypentest/result/history": { useHistory: () => ({ ready, entries: [] }) },
    "@/lib/mypentest/pending-domain": { clearPendingDomain() {}, readPendingDomain: () => null },
  });
  const view = await mount(load("components/mypentest/app/dashboard.tsx").Dashboard).settled();
  return view.render();
}

check("the dashboard leads a new owner to a first scan, and shows no empty numbers", async () => {
  const view = await dashboard({ account: { plan: null, usage: { scans_used: 0 } }, authorizations: [], scans: [] });
  assert.match(view.words, /Run your first scan/);
  assert.equal(view.find("SiteOverview"), undefined);
});

check("the dashboard shows what runs, and still opens kept results when the engine is down", async () => {
  const busy = await dashboard({ account: { usage: { scans_used: 1 } }, authorizations: [], scans: [job("running", { progress: "Reading pages" })] });
  assert.match(busy.words, /Running now shop\.example Reading pages/);
  assert.ok(!busy.words.includes("Run your first scan"));
  const down = await dashboard("The engine is not reachable.", { sites: [{ key: "shop.example", asset: "shop.example", latest: { id: SCAN }, results: [] }] });
  assert.match(down.words, /The testing engine isn't reachable right now.*Results that you kept on this device still open below/);
  assert.ok(down.find("SiteOverview"));
  assert.ok(!down.words.includes("Run your first scan"), "an unreachable engine isn't an empty account");
});

/* ── The browser's side of the API ── */

function client(answers, token = "stale") {
  const calls = [];
  const queue = [...answers];
  const load = loadTs({ "@/lib/firebase-auth": { idToken: async (fresh) => token && (fresh ? "fresh" : token) } }, {
    fetch: async (url, init) => {
      calls.push([url, init.headers.Authorization, init.headers["X-Scanner-UI"], init.cache]);
      const answer = queue.shift();
      if (answer instanceof Error) throw answer;
      return { ok: answer[0] < 400, status: answer[0], json: async () => { if (answer[1] === undefined) throw new SyntaxError("not JSON"); return answer[1]; } };
    },
  });
  return { calls, ...load("lib/mypentest/api.ts") };
}
const refused = async (run) => { try { await run; } catch (error) { return error; } return assert.fail("it should have been refused"); };

check("an expired sign-in is renewed once, and then said", async () => {
  const good = client([[401, { error: "Expired" }], [200, { id: SCAN }]]);
  assert.deepEqual(await good.api.scan(SCAN), { id: SCAN });
  assert.deepEqual(good.calls, [
    [`/mypentest/api/scans/${SCAN}`, "Bearer stale", "1", "no-store"],
    [`/mypentest/api/scans/${SCAN}`, "Bearer fresh", "1", "no-store"],
  ]);
  const bad = client([[401, { error: "Expired" }], [401, { error: "Sign in again." }]]);
  const error = await refused(bad.api.scan(SCAN));
  assert.deepEqual([error.kind, error.status, error.message, bad.calls.length], ["auth", 401, "Sign in again.", 2]);
  const out = client([], null);
  assert.equal((await refused(out.api.scan(SCAN))).kind, "auth");
  assert.equal(out.calls.length, 0, "nothing is sent without a sign-in");
});

check("each kind of failure can be told apart, also without an answer to read", async () => {
  const kind = async (...answer) => { const error = await refused(client([answer.length === 1 ? answer[0] : answer]).api.scan(SCAN)); return [error.kind, error.message]; };
  assert.deepEqual(await kind(new TypeError("Failed to fetch")), ["unavailable", "Couldn't reach MyPentest. Check your connection and try again."]);
  assert.deepEqual(await kind(503, undefined), ["unavailable", "MyPentest answered 503."]);
  assert.deepEqual(await kind(404, { error: "No such scan." }), ["request", "No such scan."]);
  const full = client([[429, { error: "No scans left.", code: "scan_quota" }], [429, { error: "Too many requests." }]]);
  assert.equal(full.scanQuota(await refused(full.api.scan(SCAN))).code, "scan_quota");
  assert.equal(full.scanQuota(await refused(full.api.scan(SCAN))), null);
});

check("a scan number can't lead to another address", async () => {
  const { api, calls } = client([[404, {}]]);
  await refused(api.scan("../billing?x=1#"));
  assert.equal(calls[0][0], "/mypentest/api/scans/..%2Fbilling%3Fx%3D1%23");
});

(async () => {
  let failed = 0;
  for (const [name, run] of checks) {
    try { await run(); console.log(`ok    ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}\n      ${String(error.stack ?? error).split("\n").slice(0, 6).join("\n      ")}`); }
  }
  console.log(`\n${checks.length - failed} of ${checks.length} checks passed.`);
  if (failed) process.exitCode = 1;
})();
