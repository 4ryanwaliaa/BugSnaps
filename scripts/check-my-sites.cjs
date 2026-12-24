/*
 * Saved websites (/my-sites/api) and the daily sign-in totals
 * (/api/signin-steps), over HTTP against the Firebase emulators. Started by
 * run-endpointradar-tests.cjs. Checking example.com does a real public lookup.
 */
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { randomUUID, randomInt } = require('node:crypto');
const ts = require('typescript');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getDatabase } = require('firebase-admin/database');
const origin = process.env.ENDPOINTRADAR_TEST_ORIGIN || 'http://127.0.0.1:3018';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:19099';
process.env.FIREBASE_DATABASE_EMULATOR_HOST = '127.0.0.1:19100';
const admin = initializeApp({ projectId: 'demo-endpointradar', databaseURL: 'https://demo-endpointradar-default-rtdb.firebaseio.com' }, 'my-sites-tests');
const auth = getAuth(admin), db = getDatabase(admin);

/** A request that never answers must say which one it was, not run into the runner's own limit. */
async function ask(label, address, options) {
  try { return await fetch(address, { ...options, signal: AbortSignal.timeout(45_000) }); }
  catch (error) { throw new Error(`${label}: ${error.name} ${error.message}`); }
}
const network = () => `198.51.100.${randomInt(1, 250)}:${randomUUID()}`;
async function call(method, { token, domain, raw, ip = network() } = {}) {
  const sends = method !== 'GET';
  const response = await ask(`${method} ${raw ? 'raw body' : domain ?? 'list'}`, `${origin}/my-sites/api`, { method, headers: { 'x-real-ip': ip, ...(token ? { authorization: `Bearer ${token}` } : {}), ...(sends ? { 'content-type': 'application/json' } : {}) }, ...(sends ? { body: raw ?? JSON.stringify({ domain }) } : {}) });
  return { status: response.status, body: await response.json(), cache: response.headers.get('cache-control'), robots: response.headers.get('x-robots-tag') };
}
async function account() {
  const email = `sites-${randomUUID().slice(0, 8)}@example.com`, password = `only-for-this-test-${randomUUID()}`;
  const { uid } = await auth.createUser({ email, password });
  const response = await fetch('http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=any', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  return { uid, email, token: (await response.json()).idToken };
}

function comparing() {
  const loaded = { exports: {} };
  // Penalties and grades come from the real check, whose other imports go to the network.
  const source = readFileSync('lib/domain-intel/report.ts', 'utf8'), real = { exports: {} };
  const build = (text) => ts.transpileModule(text, { compilerOptions: { module: 'commonjs', target: 'es2022' } }).outputText;
  new Function('module', 'exports', 'require', build(source))(real, real.exports, () => ({}));
  new Function('module', 'exports', 'require', build(readFileSync('lib/my-sites/compare.ts', 'utf8')))(loaded, loaded.exports, () => real.exports);
  const { compareCheck } = loaded.exports;
  const issue = (id, severity = 'medium') => ({ id, title: `Title ${id}`, severity, category: 'web', detail: 'x', fix: 'x' });
  const report = (findings, more = {}) => ({ domain: 'example.com', analyzedAt: '2026-12-24T10:00:00.000Z', grade: 'C', score: 70, findings, passes: [], unchecked: [], ...more });
  const ids = (site) => site.issues.map((i) => i.id).sort();

  const first = compareCheck(report([issue('hdr-csp-missing'), issue('dmarc-missing', 'high'), issue('no-ipv6', 'info')]), null);
  assert.equal(first.change, null);
  assert.deepEqual(ids(first), ['dmarc-missing', 'hdr-csp-missing'], 'notes are not issues');
  assert.deepEqual(Object.keys(first.issues[0]).sort(), ['id', 'severity', 'title'], 'only what the page shows is kept');

  // The public certificate log often doesn't answer. That says nothing about the other issues.
  const log = 'Certificate Transparency logs (public log search was unreachable)';
  const second = compareCheck(report([issue('dmarc-missing', 'high'), issue('caa-missing')], { score: 80, unchecked: [log] }), first);
  assert.deepEqual(second.change, { since: first.checkedAt, grade: 'C', score: 70, fixed: ['Title hdr-csp-missing'], added: ['Title caa-missing'], unsure: [] });
  assert.equal(second.score, 80); assert.equal(second.grade, 'B');

  // The mail lookup failed: its issue stays listed and stays in the score.
  const unsure = compareCheck(report([], { score: 100, unchecked: ['DMARC record (_dmarc TXT lookup did not complete)'] }), second);
  assert.deepEqual(unsure.change.fixed, ['Title caa-missing']); assert.deepEqual(unsure.change.unsure, ['Title dmarc-missing']);
  assert.deepEqual(ids(unsure), ['dmarc-missing']); assert.equal(unsure.score, 80, 'a failed lookup must never look like a fix');
  assert.deepEqual(compareCheck(report([]), unsure).change.fixed, ['Title dmarc-missing']);
  assert.deepEqual(compareCheck(report([], { unchecked: ['Something new'] }), second).change.fixed, [], 'an unknown lookup could have found anything');

  const mail = compareCheck(report([issue('mta-sts-missing', 'low')]), null);
  assert.deepEqual(compareCheck(report([]), mail).change.unsure, ['Title mta-sts-missing']);
  assert.deepEqual(compareCheck(report([], { passes: [{ id: 'mta-sts-present' }] }), mail).change.fixed, ['Title mta-sts-missing']);

  // Every "could not check" text in the real check must be known here, or nothing would ever count as fixed.
  const known = [...readFileSync('lib/my-sites/compare.ts', 'utf8').matchAll(/^ {2}\["([^"]+)", \//gm)].map((m) => m[1]);
  const texts = ['findings', 'web-findings'].flatMap((file) => [...readFileSync(`lib/domain-intel/${file}.ts`, 'utf8').matchAll(/unchecked\.push\([`"]([^`"]+)/g)].map((m) => m[1]));
  assert(texts.length >= 11 && known.length >= 11);
  for (const text of texts) assert(known.some((start) => text.startsWith(start)), `compare.ts does not know this lookup: ${text}`);
}

async function guests() {
  for (const method of ['GET', 'POST', 'DELETE']) assert.equal((await call(method, { domain: 'example.com' })).status, 401, `${method} needs an account`);
  assert.equal((await call('GET', { token: 'not-a-token' })).status, 401);
}

async function saving() {
  const user = await account(), other = await account();
  const empty = await call('GET', user);
  assert.deepEqual(empty.body, { sites: [] });
  assert.equal(empty.cache, 'no-store'); assert.match(empty.robots, /noindex/);

  for (const domain of ['', 'localhost', '127.0.0.1', '169.254.169.254', '[::1]', 'a b.com', 7]) assert.equal((await call('POST', { ...user, domain, ip: network() })).status, 400, `refuses ${domain}`);
  assert.equal((await call('POST', { ...user, raw: 'x'.repeat(2000) })).status, 413);

  const saved = await call('POST', { ...user, domain: 'https://Example.com/path?q=1' });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal(saved.body.sites.length, 1);
  const [site] = saved.body.sites;
  assert.equal(site.domain, 'example.com'); assert.equal(site.change, null); assert.match(site.grade, /^[A-F]$/); assert(Array.isArray(site.issues));
  assert.deepEqual((await call('GET', user)).body, saved.body, 'the same list after a reload');

  const again = await call('POST', { ...user, domain: 'example.com' });
  assert.equal(again.body.sites.length, 1, 'checked again, not added twice');
  assert.equal(again.body.sites[0].change.since, site.checkedAt);

  assert.deepEqual((await call('GET', other)).body, { sites: [] }, 'accounts never see each other');
  assert.deepEqual((await call('DELETE', { ...other, domain: 'example.com' })).body, { sites: [] });
  assert.equal((await call('GET', user)).body.sites.length, 1, 'removing touches only your own list');

  const branch = (await db.ref('endpointRadar/savedSites').get()).val();
  const stored = JSON.stringify(branch);
  for (const secret of [user.uid, user.email]) assert(!stored.includes(secret), 'saved results must not name the account');
  const direct = await fetch('http://127.0.0.1:19100/endpointRadar/savedSites.json?ns=demo-endpointradar-default-rtdb');
  assert.equal(direct.status, 401, 'browsers must not read the saved results');

  assert.deepEqual((await call('DELETE', { ...user, domain: 'example.com' })).body, { sites: [] });
  assert.equal((await call('POST', { ...user, domain: `${randomUUID()}.invalid` })).status, 404, 'a name that does not exist is not saved');
  assert.deepEqual((await call('GET', user)).body, { sites: [] });
}

async function limits() {
  const user = await account();
  const { createHash } = require('node:crypto');
  const hash = (value) => createHash('sha256').update(value).digest('hex');
  const site = (domain) => ({ domain, checkedAt: '2026-12-24T10:00:00.000Z', grade: 'A', score: 100 });
  await db.ref(`endpointRadar/savedSites/${hash(user.uid)}`).set(Object.fromEntries([1, 2, 3, 4, 5].map((n) => [hash(`site${n}.example`).slice(0, 32), site(`site${n}.example`)])));
  const listed = await call('GET', user);
  assert.equal(listed.body.sites.length, 5);
  assert.deepEqual([listed.body.sites[0].issues, listed.body.sites[0].change], [[], null], 'empty lists come back as lists');
  assert.equal((await call('POST', { ...user, domain: 'example.com' })).status, 409, 'a sixth website is refused');

  // That was the first of six a minute. A full account is refused before any lookup, so this part is quick.
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await call('POST', { ...user, domain: 'example.com', ip: network() })).status);
  assert.deepEqual(statuses, [409, 409, 409, 409, 409, 429], 'one account cannot run checks without end');
}

async function totals() {
  const day = new Date().toISOString().slice(0, 10), ref = db.ref(`endpointRadar/signInSteps/${day}`);
  const send = (data, ip = network()) => ask(`count ${JSON.stringify(data).slice(0, 60)}`, `${origin}/api/signin-steps`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': ip }, body: typeof data === 'string' ? data : JSON.stringify(data) });
  const read = async () => (await ref.child('phishlens/google').get()).val() ?? 0;
  const before = await read();
  const sent = await Promise.all([1, 2, 3].map(() => send({ place: 'phishlens', step: 'google' })));
  assert.deepEqual(sent.map((r) => r.status), [204, 204, 204]); assert.equal(sent[0].headers.get('set-cookie'), null);
  assert.equal(await read(), before + 3, 'none lost when they arrive together');
  for (const bad of [{ place: 'phishlens', step: 'me@example.com' }, { place: '../x', step: 'google' }, { place: 'toString', step: 'shown' }, '[]', 'x']) assert.equal((await send(bad)).status, 400);
  assert.equal((await send('x'.repeat(500))).status, 413);
  const ip = network(); let last;
  for (let i = 0; i < 41; i++) last = await send({ place: 'x', step: 'x' }, ip);
  assert.equal(last.status, 429);
  assert(!JSON.stringify((await ref.get()).val()).includes('@'));
}

comparing();
const timed = async (part) => { const from = Date.now(); await part(); console.log(`  ${part.name}: ${((Date.now() - from) / 1000).toFixed(1)}s`); };
Promise.all([guests, saving, limits, totals].map(timed))
  .then(() => console.log('PASS saved websites: comparison, failed lookups, sign-in needed, bad names refused, own list only, no identities stored, five-site limit, throttling, direct database denial. Sign-in totals: counted together, fixed labels only.'))
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.goOffline());
