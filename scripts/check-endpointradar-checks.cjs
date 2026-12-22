/*
 * The free limit on browser PC checks, over HTTP against the Firebase
 * emulators. Started by run-endpointradar-tests.cjs; see docs/endpointradar/managed.md.
 */
const assert = require('node:assert/strict');
const { randomUUID, randomInt } = require('node:crypto');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getDatabase } = require('firebase-admin/database');
const url = `${process.env.ENDPOINTRADAR_TEST_ORIGIN || 'http://127.0.0.1:3018'}/endpointradar/api/checks`;
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:19099';
process.env.FIREBASE_DATABASE_EMULATOR_HOST = '127.0.0.1:19100';
const admin = initializeApp({ projectId: 'demo-endpointradar', databaseURL: 'https://demo-endpointradar-default-rtdb.firebaseio.com' }, 'check-tests');
const auth = getAuth(admin), db = getDatabase(admin);
const FREE = 3;

const network = () => `198.51.100.${randomInt(1, 250)}:${randomUUID()}`;
async function call(method, { ip = network(), token, cookie, check = randomUUID(), raw } = {}) {
  const response = await fetch(url, { method, headers: { 'x-real-ip': ip, ...(token ? { authorization: `Bearer ${token}` } : {}), ...(cookie ? { cookie } : {}), ...(method === 'POST' ? { 'content-type': 'application/json' } : {}) }, ...(method === 'POST' ? { body: raw ?? JSON.stringify({ check }) } : {}) });
  return { status: response.status, body: await response.json(), cookie: response.headers.get('set-cookie'), retry: response.headers.get('retry-after') };
}
async function account(verified = false) {
  const email = `check-${randomUUID().slice(0, 8)}@example.com`, password = `only-for-this-test-${randomUUID()}`;
  const { uid } = await auth.createUser({ email, password, emailVerified: verified });
  const response = await fetch('http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=any', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  return { uid, email, token: (await response.json()).idToken };
}
const entitle = (uid, until) => db.ref(`entitlements/${uid}/endpointradar`).set({ until });

async function guests() {
  assert.deepEqual((await call('GET')).body, { plan: 'guest', limit: 1, remaining: 1 });
  const first = await call('POST');
  assert.equal(first.status, 200, JSON.stringify(first)); assert.equal(first.body.remaining, 0);
  assert.match(first.cookie, /er_guest_checks=1; Path=\/endpointradar;.*HttpOnly; Secure; SameSite=Lax/);
  const cookie = first.cookie.split(';')[0];
  assert.equal((await call('GET', { cookie })).body.remaining, 0);
  const second = await call('POST', { cookie });
  assert.equal(second.status, 402); assert.equal(second.body.code, 'sign_in');
  // Clearing cookies helps only a few times a day on one network.
  const ip = network(), statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await call('POST', { ip })).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 402]);
}
async function badRequests() {
  assert.equal((await call('POST', { check: 'x' })).status, 400);
  assert.equal((await call('POST', { raw: '[]' })).status, 400);
  assert.equal((await call('POST', { raw: JSON.stringify({ check: randomUUID(), pad: 'x'.repeat(2000) }) })).status, 413, 'a snapshot can never be uploaded by mistake');
  assert.equal((await call('GET', { token: 'not-a-token' })).status, 401);
  const ip = network(); let limited;
  for (let i = 0; i < 31; i++) limited = await call('POST', { ip, check: 'x' });
  assert.equal(limited.status, 429); assert(Number(limited.retry) > 0);
}
async function accounts() {
  // Most new accounts haven't confirmed their email yet; the free checks work anyway.
  const user = await account(false);
  assert.deepEqual((await call('GET', user)).body, { plan: 'free', limit: FREE, remaining: FREE });
  const same = randomUUID();
  assert.equal((await call('POST', { ...user, check: same })).body.remaining, FREE - 1);
  assert.equal((await call('POST', { ...user, check: same })).body.remaining, FREE - 1, 'a retried request is not counted twice');
  const race = await Promise.all(Array.from({ length: 8 }, () => call('POST', user)));
  assert.equal(race.filter((r) => r.status === 200).length, FREE - 1, 'opening many tabs must not beat the limit');
  assert(race.filter((r) => r.status !== 200).every((r) => r.status === 402 && r.body.code === 'upgrade'));
  assert.equal((await call('GET', user)).body.remaining, 0);
  assert.equal((await call('POST', { ...user, check: same })).status, 200, 'a counted check can still be shown again');

  await entitle(user.uid, Date.now() + 86_400_000);
  assert.deepEqual((await call('GET', user)).body, { plan: 'paid', limit: null, remaining: null });
  for (let i = 0; i < 4; i++) assert.equal((await call('POST', user)).status, 200, 'a plan has no limit');
  await entitle(user.uid, Date.now() - 1);
  assert.equal((await call('POST', user)).status, 402, 'an ended plan goes back to the free limit');

  // Paid checks don't use up the free ones.
  const trial = await account(true);
  await entitle(trial.uid, Date.now() + 86_400_000);
  for (let i = 0; i < 4; i++) await call('POST', trial);
  await entitle(trial.uid, Date.now() - 1);
  assert.equal((await call('GET', trial)).body.remaining, FREE);

  const stored = JSON.stringify((await db.ref('endpointRadar/browserChecks').get()).val());
  for (const secret of [user.uid, user.email, trial.uid]) assert(!stored.includes(secret), 'the count must not name the account');
  const direct = await fetch('http://127.0.0.1:19100/endpointRadar/browserChecks.json?ns=demo-endpointradar-default-rtdb');
  assert.equal(direct.status, 401, 'browsers must not read or change the counts');
}

Promise.all([guests(), badRequests(), accounts()])
  .then(() => console.log('PASS checks: guest limit and cookie, network ceiling, unverified accounts, parallel requests, retries, plan bypass and expiry, no uploads, throttling, no identities stored, direct database denial.'))
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.goOffline());
