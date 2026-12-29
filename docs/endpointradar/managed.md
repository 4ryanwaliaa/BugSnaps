# EndpointRadar managed infrastructure (beta)

The managed API is separate from the existing browser-only importer. All server data is scoped to `/endpointRadar` in the same Firebase project as the authenticated users. The existing database root rules must deny client reads and writes, and `/endpointRadar` must remain denied to all clients. Firebase rules cascade: a child denial cannot cancel an ancestor grant. Merge and verify rules carefully; do not overwrite other applications’ rules. Only after confirming the effective rules and testing direct client access, set `ENDPOINTRADAR_DATABASE_LOCKED=true`. `dedicated-database.rules.json` is an emulator-only deny-all fixture, not a replacement for production rules.

Server-only environment: `ENDPOINTRADAR_DATABASE_URL`, `ENDPOINTRADAR_SERVICE_ACCOUNT_JSON`, and `ENDPOINTRADAR_DATABASE_LOCKED=true`. Restrict service account access and never expose those values as `NEXT_PUBLIC_*`. The service account belongs to the Firebase Auth project `mypentest-bugsnaps`; its administrative RTDB permissions are broad, and application code scopes requests to the EndpointRadar subtree. Verified Firebase email is mandatory. Workspace membership is enforced by the server. Invitations are bound to verified email and expire after seven days; administrators deliver invite codes themselves. Device secrets are generated once, stored only as SHA-256 digests, and must be installed securely on the matching machine.

Limits: 10 workspaces per account, 25 workspaces per service, 20 devices per workspace (maximum 500 total), 128 KiB request, last 10 scan records per device, 100 alerts per event stream. Only the last 10 scan IDs are retained; duplicate retained IDs are idempotent, and unique scans must have a valid, non-future capture timestamp newer than the last accepted capture. Completing a review saves an independent snapshot per device for future reports; it survives scan-history rotation and is replaced by the next completed review. Reports reject mixed review revisions. The watchdog reads a separate compact monitor record. Device records are transacted together; this bounded design is for small workspaces and needs load testing. Scans and alert contents can contain sensitive information. Local emulator HTTP tests cover basic tenant isolation, invite replay and member revocation, viewer access, device authentication and revocation, schedules and retest requests, persistent review comparisons, idempotent upload, concurrent upload limiting, and direct database denial. Production integration, Windows scheduled scans against the live service, load tests and security review remain required.

## Emulator integration test (PowerShell)

Requires Java 21 and Firebase CLI (`firebase`) and installs from `npm ci`. Start the emulators in one terminal:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
firebase emulators:start --config docs/endpointradar/firebase.test.json --project demo-endpointradar --only auth,database
```

In another terminal, set the emulator endpoints for the Next.js process only:

```powershell
$env:ENDPOINTRADAR_ALLOW_EMULATOR='true'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:19099'
$env:FIREBASE_DATABASE_EMULATOR_HOST='127.0.0.1:19100'
node node_modules/next/dist/bin/next dev --webpack -p 3018
```

Then run `node scripts/check-endpointradar-managed.cjs`. Emulator data persists for that emulator session; start with fresh emulator state if capacity limits are hit. The test creates temporary accounts and workspace records in the emulator only. The `ENDPOINTRADAR_ALLOW_EMULATOR` bypass is ignored by production builds.

## Browser PC check

`/endpointradar/scan` reads a pasted snapshot in the visitor's tab. The snapshot is never uploaded; `/endpointradar/api/checks` only counts checks. The limits are in `lib/endpointradar/pc-check-limits.ts` and every page reads them from there.

- Without an account: a cookie, plus a daily ceiling per network held in memory.
- Free account: `endpointRadar/browserChecks/{hashed account}/{YYYY-MM}`. A confirmed email is not required.
- EndpointRadar Managed (trial included): no limit, nothing counted against the account.
- `endpointRadar/browserStats/{YYYY-MM-DD}` holds daily totals per outcome (`guest`, `free`, `paid`, `sign_in`, `upgrade`) and names nobody. `upgrade` against `paid` shows whether the limit leads to trials.

Someone who edits the page can skip the count. Enforcing it on the server would mean uploading process lists, whose command lines can contain passwords.

The detection rules in `lib/endpointradar/detections.ts` mirror the Python scanner's. `node scripts/check-endpointradar-browser.cjs` compares the two, so change both together. `node scripts/check-endpointradar-checks.cjs` tests the limits against the emulators above.

## Production setup

The project pins Node 22 and Firebase Admin 13.10.0. The newer SDK's ESM dependency failed under Vercel's runtime loader even after a successful build; CI explicitly checks server imports with `require(ESM)` disabled. Dashboard entry links load a new document so Firebase receives the managed page's CSP.

1. Sign in to a Vercel account with access to the `4ryanwaliaa` team and `bug-snaps` project using `vercel login --global-config <directory>`. The current account username is `4ryanwalia-4917`; the setup script verifies the project ID and linked GitHub repository.
2. Confirm Firebase CLI authentication to `mypentest-bugsnaps`. Run `node scripts/configure-endpointradar.cjs <directory>`. This checks project access and current rules before creating an EndpointRadar service account/key, sends the key directly to encrypted Vercel production environment variables, and sets the GitHub scheduler secret. It never writes the key to disk or enables billing. The runtime service account has Firebase Auth viewer and Realtime Database admin roles; application access is scoped to `/endpointRadar`.
3. Build and deploy the reviewed commit. The managed page shows a setup message until `ENDPOINTRADAR_DATABASE_LOCKED=true` is set at build time.
4. Run the watchdog workflow manually and verify it succeeds. GitHub requests it every 15 minutes (best effort); the Vercel daily cron is a backup. Both use the same random secret. Alerts are in-app; no email service is configured.
5. With separate verified test accounts, create two client workspaces and verify viewer isolation, invitation acceptance, and revocation on the live service. Enroll an authorized Windows device, verify a scheduled report and retest request, and inspect an exported client PDF.

Production API smoke verification passed on 28 October 2026 at `d332bdc`: synthetic client isolation, invitations, schedules, retest requests, scan changes, saved review baselines, credential revocation and direct database denial. Temporary accounts and records were removed and their cleanup checked. The authenticated [production watchdog run](https://github.com/4ryanwaliaa/BugSnaps/actions/runs/40726831364) also passed. This verifies the service using synthetic reports, not a physical device installation.

A device is overdue after the greater of twice its configured scan interval or the interval plus 15 minutes for the next polling opportunity, 14 minutes for task execution, and 2 minutes of scheduler grace. Thus a 15-minute schedule has a 46-minute threshold. The dashboard compares this threshold with the scan capture time; reporting alerts compare it with the last successful receipt (or enrollment time before the first receipt). Both can be delayed by scheduler, network, or clock conditions; the 2-minute allowance is not a guaranteed maximum delay.

The Windows helper runs under the signed-in installing account with limited privileges. It cannot run while that account is signed out. Use Windows PowerShell 5.1 for installation; the task explicitly uses that runtime, its own working directory, and permits battery operation. The scanner GitHub Windows self-scan and Linux/Windows matrix passed at revision `1cf2f97`.

## Windows device validation

On 28 October 2026, the local Windows scanner completed successfully. The installer also created the restricted directory, DPAPI-protected secret and limited interactive scheduled task. Direct execution of the installed helper uploaded a real report successfully. Two further manual CLI scans were accepted by the live API; the second capture at 23:56:49 IST followed the retest request at 23:56:35 IST. This confirms manual scanning and reporting, not automatic scheduled execution.

A simulated failure event produced one in-app alert without changing the successful-report timestamp. A separately named synthetic overdue fixture had only its own monitor timestamp backdated by 47 minutes. [First watchdog run](https://github.com/4ryanwaliaa/BugSnaps/actions/runs/40745216778) and [second watchdog run](https://github.com/4ryanwaliaa/BugSnaps/actions/runs/40745258051) succeeded, produced one outage alert without duplication, and reporting again cleared the missing marker. The fixture did not represent an actual 47-minute physical-device outage. Temporary users, workspace records, task and agent directory were removed and cleanup checked.

Automatic task launches on this device returned `0xFFFD0000` before a successful helper run, while direct helper execution succeeded. The cause was not known then. See the next section.

### Why the task did not start, and the fix

Some packaged (MSIX) apps give every program they start a private copy of new files under `%LOCALAPPDATA%`. An installer run from a terminal inside such an app creates the agent directory in that private copy. The files look normal in that terminal, so running the helper directly works. Task Scheduler runs outside the app, cannot find them, and every launch fails before the helper starts.

Checked on one Windows 11 PC on 22 and 23 December 2026:

| Installer | Run from | Result of the task's own trigger |
| --- | --- | --- |
| 28 October version | inside a packaged app | `0xFFFD0000` |
| `5b2150c` (adds a working directory) | inside a packaged app | `0x8007010B`, invalid directory |
| `5b2150c` | a terminal that is not redirected | started, result 0, scan received |
| fixed version | inside a packaged app | refused before creating a task |
| fixed version | a terminal that is not redirected | started, result 0, scan received |

The files from 28 October were already deleted, so its cause cannot be proven after the fact. The same installer version gave the same code in this test, which fits. The terminal that was not redirected was Windows PowerShell 5.1 in the Claude app's Terminal panel; a script outside the app saw the files it wrote. Folders created by PowerShell in Windows Terminal, and by PowerShell started through Windows Explorer, were not redirected either. The scanner ran from a virtual environment made with Microsoft Store Python and worked; installing it directly into Store Python was not tested.

The installer now looks for its own marker file in those private copies and stops if it finds it. After creating the task it waits up to three minutes for Windows to start the helper by itself, and undoes the install if Windows cannot open it. The helper holds a lock file, so a scan started by hand cannot overlap the task's own. The task still runs with limited privileges as the signed-in user, and no machine execution policy was changed.

Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-endpointradar-installer.ps1` from a normal window to test the installer. It replaces Task Scheduler and the network with stand-ins. CI does not run it, because the installer refuses the elevated account CI uses.

### Automatic launches verified

On 23 December 2026 the fixed installer was run twice from the terminal that is not redirected, against the local emulators. The test copies changed only the service address, folder name and task name. The first install used revision `609374a`; the second used `777c347`, which differs only in how the installer confirms the first launch. Both kept the shipped 15-minute trigger, and nobody started a task by hand. The parent process of the first install's first helper run was the Task Scheduler service.

| Launch (IST) | Install | Expected | Result |
| --- | --- | --- | --- |
| 00:45:02 | first | first scan | code 0, scan received 00:51:01 |
| 00:51:42 | second | first scan | code 0, scan received 00:54:07 |
| 01:00:03 | first | not due yet | code 0, no scan |
| 01:06:43 | second | retest | code 1, test server was stopped |
| 01:15:03 | first | scheduled scan | code 1, test server was restarting; failure alert raised |
| 01:21:43 | second | retest | code 0, scan received 01:25:36 |
| 01:30:03 | first | scheduled scan | code 0, scan received 01:31:20 |

The second install's schedule was set to 1,440 minutes before the retest was requested, so only the request could make that scan due. The restarted server was given the same test device records, because emulator data is lost when it stops.

Not covered: the live service, other PCs or Windows versions, sign-out, restart, sleep, battery power, or runs longer than an hour.

The interval counts from the start of the scan, not the launch. On a busy PC the scan can start more than a minute after the launch, so the next launch can fall just short of a 15-minute interval and the scan waits for the one after. That is why 01:00:03 did not scan. The 46-minute overdue threshold allows for this.
