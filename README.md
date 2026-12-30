# BugSnaps - Find. Fix. Fortify.

The BugSnaps platform and website (`bugsnaps.in`), spanning four core security products—**MyPentest** (flagship automated web and API penetration testing at `/mypentest`), **PhishLens** (local phishing URL inspection at `/phishing-detector`), **EndpointRadar (EDR)** (endpoint detection, telemetry, and Windows posture assessment at `/endpointradar`), and **MyOSINT (formerly MyRecon)** (OSINT and digital footprint reconnaissance at [myosintapp.com](https://www.myosintapp.com/), summarized at `/myrecon`)—alongside expert-led security assessments and local **Apache-2.0** open-source and community tooling.

> **Local-only repository state (R6):** All open-source packages, community tools, documentation, and site changes in this workspace are prepared strictly locally. No packages have been published to PyPI or npm, and no changes have been pushed to external git remotes or live production deployments.

## Products

1. **MyPentest (`/mypentest`)** — Flagship automated web application and API penetration testing engine with 56 checks (32 passive + 24 safe-active), account-bound DNS TXT authorization, CVSS 3.1 reporting, and JSON/Markdown/HTML/SARIF 2.1.0 report exports.
2. **PhishLens (`/phishing-detector`)** — Browser-local phishing link inspector that checks defanged URLs, Punycode/IDN labels, homoglyphs, brand lookalikes, embedded redirects, and message mismatch without connecting to the submitted destination.
3. **EndpointRadar (EDR) (`/endpointradar`)** — Windows endpoint posture scanner, local browser workspace (`/endpointradar/app`), and local open-source Python EDR telemetry engine (`open-source/endpointradar-edr/`) covering process command-line LOLBin rules, listening sockets, persistence checks, file integrity monitoring, and OS security posture.
4. **MyOSINT (formerly MyRecon) (`/myrecon`)** — OSINT and digital footprint research platform hosted on [myosintapp.com](https://www.myosintapp.com/) and Android for public username, breach exposure, domain, DNS, WHOIS, and IP investigations within authorized scope.

## Open-source & community tooling (`Apache-2.0`, strictly local)

Licensed under the **Apache License, Version 2.0** (`LICENSE`, `Copyright 2026 BugSnaps (Aryan Walia)`). Dedicated website pages live at `/open-source` (`app/open-source/page.tsx`) and `/community` (`app/community/page.tsx`), backed by shared metadata in `lib/open-source.ts`.

### 1. `open-source/endpointradar-edr/` — EndpointRadar EDR (Python `>=3.9`, stdlib-only)

Local cross-platform EDR telemetry and host posture package (`psutil` strictly optional; compatible with Python 3.9+ and 3.13+):

- **Process & LOLBin detection (`process_monitor.py`, `rules.py`)**: Enumerates live processes and command lines (Windows CIM `Win32_Process` + `tasklist` fallback; POSIX `ps`/`/proc`) and evaluates deterministic MITRE ATT&CK-mapped rules.
- **Network posture (`network_posture.py`)**: Maps listening TCP/UDP sockets to PIDs (`netstat`, `ss`, `lsof`, `/proc/net/tcp`), classifies loopback vs. wildcard binds, and flags risky exposed services.
- **Persistence & FIM (`persistence.py`, `file_integrity.py`)**: Audits Run/RunOnce keys, Startup folders, scheduled tasks, cron/autostart/LaunchAgents, and computes SHA-256 baselines and drift diffs.
- **Host posture & exporters (`host_posture.py`, `exporters.py`)**: Collects Defender/AV, Tamper Protection, Firewall profiles, patch age, Secure Boot, and drive encryption posture, exporting JSON compatible with `/endpointradar/app` and `run-agent.ps1` as well as **SARIF 2.1.0**.

```powershell
# Run EndpointRadar EDR directly from local source without installing or publishing
python open-source/endpointradar-edr/src/endpointradar_edr scan --format json --no-save --quiet --output scan.json
python open-source/endpointradar-edr/src/endpointradar_edr scan --format sarif --output scan.sarif
python -m unittest discover -s open-source/endpointradar-edr/tests -v

# Or invoke as a module via PYTHONPATH (PowerShell / Bash)
$env:PYTHONPATH = "open-source/endpointradar-edr/src"
python -m endpointradar_edr scan --format text
```

### 2. `open-source/community-tools/` — Community Editions (`Apache-2.0`, strictly local)

- **`phishlens-cli/`** (`phishlens_community`, Python `>=3.9`, stdlib-only): Local URL defanging, RFC 3492 Punycode decoding, mixed-script homoglyph and brand typo inspection, plus offline RFC 5322 `.eml` header authentication (`Authentication-Results`, `From` vs. `Return-Path`/`Reply-To` alignment).
- **`myrecon-cli/`** (`myrecon_community`, Python `>=3.9`, stdlib-only): Authorized scope validator (domain/CIDR allowlist + private/reserved IP guard), TLS certificate inspector (`ssl` + `socket`), HTTP security header and CSP grader, and DNS record lookup.
- **`mypentest-community/`** (`mypentest-community`, private Node ESM package, zero external npm dependencies): Local scope validator, MyPentest JSON & SARIF 2.1.0 report severity/confidence gate helper, HMAC-SHA256 webhook signature verifier with replay-window protection, and a local reference gate workflow example (`ci/local-ci-gate-example.yml`).

```powershell
# Run community CLIs and tests directly from local source (Python 3.9+ / 3.13+ and Node 20+)
python open-source/community-tools/phishlens-cli/src/phishlens_community inspect-url "hxxps://paypa1[.]com@evil.example/login" --format json
python -m unittest discover -s open-source/community-tools/phishlens-cli/tests -v

python open-source/community-tools/myrecon-cli/src/myrecon_community check-scope --target https://app.example.com --allow example.com
python -m unittest discover -s open-source/community-tools/myrecon-cli/tests -v

node --test open-source/community-tools/mypentest-community/tests/*.test.mjs
```

## Defensive security resources

Follow the [BugSnaps defensive security feed](https://bugsnaps.in/resources/atom.xml) in an Atom reader.

- [Open-source security & EDR tools](https://bugsnaps.in/open-source) documents the Apache-2.0 EndpointRadar EDR package and local community packages.
- [Security community & local tool editions](https://bugsnaps.in/community) covers local community workflows, contribution tracks, and responsible testing rules.
- [PhishLens link checker](https://bugsnaps.in/phishing-detector) reviews suspicious URL text locally in the browser.
- [Phishing link checker comparison](https://bugsnaps.in/compare/phishing-link-checkers) explains the evidence and data-sharing tradeoffs for five tools.
- [Phishing link checker benchmark](https://bugsnaps.in/benchmarks/phishing-link-checker) publishes the offline evaluation method and aggregate results.
- [Website security checklist](https://bugsnaps.in/website-security-checklist) includes a release evidence template for HTTPS, access, backups, and monitoring.
- [EndpointRadar](https://bugsnaps.in/endpointradar) provides EndpointRadar EDR documentation, posture scanning, and the local browser workspace.
- [Windows Event Viewer evidence worksheet](https://bugsnaps.in/guides/windows-endpoint-evidence-handling) includes a downloadable CSV and a worked example for documenting file-share events.
- [Windows Security Protection History](https://bugsnaps.in/guides/windows-security-protection-history) explains where to find recent alerts and what details to share with IT.

## Stack & local website development

- **Next.js 15** (App Router) + **TypeScript**, statically rendered except the MyPentest API proxy
- **Tailwind CSS v4** — design tokens in `app/globals.css`
- **Firebase Auth + Realtime Database** (client SDK, lazy-loaded) — MyPentest sign-in; essential account controls only
- **Lucide** icons; Framer Motion only on `/personal`

```bash
npm install
npm run dev                 # http://localhost:3000
npx tsc --noEmit            # TypeScript check
npm run lint                # ESLint check
npm run build               # Production build
npm run check:guides        # Guide inventory check
node scripts/check-assessments.cjs
node scripts/check-assurance.cjs          # MyPentest: how findings are read, rated, explained and compared
node scripts/check-assurance-reports.cjs  # MyPentest: the written report and every file made from it
node scripts/assurance-benchmark.cjs      # MyPentest: accuracy on labelled, made-up cases
node scripts/check-assessment-ui.cjs
node scripts/check-firebase-storage.cjs
node scripts/check-mypentest-pdf.cjs
node scripts/check-payments.cjs
node scripts/check-analytics.cjs
node scripts/check-seo.cjs --base http://localhost:3000
node scripts/e2e-seo/run-all.cjs --base http://localhost:3000
node scripts/check-results-journey.cjs http://localhost:3000   # MyPentest results in a browser; needs playwright-core and Chrome
node scripts/check-assurance-links.cjs    # Opens every reference link of the MyPentest explanations; needs the internet
```

## Where things live

| What | File |
| --- | --- |
| Root open-source license (`Apache-2.0`) | `LICENSE` |
| Site URL, org details, metadata builder, JSON-LD helpers | `lib/site.ts` |
| Product line (nav, footer, `/products`, homepage) | `lib/products.ts` |
| **Pricing and plans — the only place prices/limits are defined** | `lib/plans.ts` |
| Open-source & community catalog metadata | `lib/open-source.ts` |
| Local EndpointRadar EDR Python package | `open-source/endpointradar-edr/` |
| Local community tools (PhishLens, MyRecon, MyPentest) | `open-source/community-tools/` |
| Indexable pages → sitemap | `lib/routes.ts` (+ blog posts from `lib/blog.ts`) |
| Service pages content | `lib/services.ts` → `components/site/service-page.tsx` |
| Comparison pages content | `lib/compare.ts` → `components/site/compare-page.tsx` |
| Blog posts | `lib/blog.ts` |
| MyPentest routes and helpers | `lib/mypentest.ts`, `lib/mypentest/*` |
| Security headers, CSP, canonical-host redirect | `next.config.ts` |

## Pages

`/` (short homepage) · `/mypentest` · `/mypentest/example-report` · `/phishing-detector` ·
`/endpointradar` · `/myrecon` · `/products` · `/pricing` · `/open-source` · `/community` ·
`/services` · `/penetration-testing` · `/web-application-pentesting` ·
`/api-security-testing` · `/network-pentesting` · `/compare` (+3 comparisons) ·
`/blog` (+posts) · `/guides` · `/about` · `/contact` · `/careers` · `/personal` · legal pages.

The signed-in MyPentest app is `/mypentest/app` (dashboard), `/mypentest/app/new`
(target → DNS verification → configure → start) and
`/mypentest/app/assessment?id=…` (live progress, attack surface, report,
exports). Private routes (`/mypentest/app/*`, `/endpointradar/app`, `/endpointradar/managed`,
`/phishing-detector/team/*`) are `noindex`, `X-Robots-Tag: noindex`, and disallowed in `robots.txt`.

Old homepage anchors (`/#services`, `/#pricing`, `/#contact` …) are forwarded
to their new pages in the browser (`components/home/legacy-hash-redirect.tsx`).
Domain Intelligence was removed; `/api/domain-intel` is gone (404).

## MyPentest integration

The browser never holds a scanner key. It signs in with Firebase and calls
`/mypentest/api/*` with its ID token; `app/mypentest/api/[...path]/route.ts`
forwards allowlisted paths to the engine, which verifies the token itself.

| Env var (Vercel) | Scope | Meaning |
| --- | --- | --- |
| `MYPENTEST_ENGINE_URL` | server only | The hosted engine, e.g. `https://mypentest-api.onrender.com`. Unset → the API answers 503 "not connected". |
| `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR` | dev only | Optional Firebase Auth emulator origin for local testing. |

Engine deployment, Firebase console steps and the security model are in the
scanner repository: `docs/MYPENTEST_HOSTED.md`.

The example report (`lib/mypentest/example-report.json`) is real engine output
from a scan of BugSnaps' own deliberately vulnerable test app, with the host
renamed and query strings/evidence removed. It is labelled as an example
everywhere it appears.

## SEO

Every indexable page uses `pageMetadata()` for a unique title, description,
canonical (`https://bugsnaps.in/...`), Open Graph and Twitter card.
Structured data: Organization + WebSite (layout), SoftwareApplication (MyPentest),
Service (service pages), FAQPage (only where a visible FAQ exists),
Article (blog), BreadcrumbList (inner pages), ItemList / CollectionPage (`/products`, `/open-source`, `/community`).
`www.bugsnaps.in` permanently redirects to `bugsnaps.in` (`next.config.ts`) — don't also configure the opposite redirect in Vercel, or they will loop.

MyRecon backlinks: see `docs/MYRECON-BACKLINKS.md`.

## Google Analytics

The BugSnaps GA4 web stream is `G-GQWKB7QXXY`, configured for
`https://bugsnaps.in` with **Enhanced measurement OFF**. Keep it off in
Admin → Data streams → this web stream.
This is required: automatic history, form, search and outbound-click events
could otherwise send URLs or form metadata outside our manual page-view filter.
Keep Google Signals and advertising features disabled.

The verified stream ID is the default. To use a different stream, set
`NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` and rebuild/redeploy; an explicitly
empty value disables analytics. This ID is public, not a secret. Collection
only runs on `bugsnaps.in`, so local and preview visits do not enter the reports.

The tag loads only after **Allow analytics**, including for returning visitors
who previously accepted the old essential-only wording. It measures known
public pages on initial load and client navigation. Private MyPentest routes,
APIs and unknown paths are excluded. Page URLs and referrers omit query strings
and fragments; account IDs, targets and form values are never sent by this code.
The one exception is the landing page view after our own links from MyOSINT and
MyRecon. It keeps `utm_source` (`myosint` or `myrecon`), `utm_medium=referral`
and `utm_campaign` (`domain_lookup_result` or `footer`) when all three match
exactly, and later pages and events never carry them. A new site or link needs
its value added to `ARRIVAL_LABELS` in `components/site/google-analytics.tsx`,
and the privacy page checked. `node scripts/check-analytics.cjs` tests this.
Cookie settings → **Essential only** disables collection immediately and removes
first-party `_ga` cookies. A blocked browser-storage choice applies for that page.

Verify a fresh visit sends no Google request until opt-in, an accepted visit
appears in Reports → Realtime, client navigation counts once per page, and
withdrawal stops collection. Directly opening `/mypentest/app` must not load
the tag even with consent saved. Verify Enhanced measurement remains OFF
before changing the stream settings.

## Contact form

`components/sections/contact.tsx` submits to Web3Forms (public access key, it can
only send mail to us). `/contact?topic=…` preselects the topic. A honeypot field
filters bots and a `mailto:` fallback covers relay outages.

## Content rules

No fabricated stats, testimonials, customers or logos. Anything not yet built is
labelled "Planned" or "Coming soon". Competitor comparisons describe categories,
never unverified claims about a named product.
