import type { Post } from "@/lib/blog";

const reactRce =
  "https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components";
const reactFollowup =
  "https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components";
const nextOctober =
  "https://nextjs.org/blog/nextjs-security-update-october-14-2026";

export const recentAdvisoryPosts: Post[] = [
  {
    slug: "react2shell-cve-2025-55182-website-check",
    title: "React2Shell CVE-2025-55182: Check Exposure",
    description:
      "Check React2Shell (CVE-2025-55182) exposure: inspect deployed React Server Components dependencies, verify patches, and run a scoped website scan.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "React2Shell CVE-2025-55182",
      "React Server Components RCE",
      "CVE-2025-55182 website check",
      "react-server-dom-webpack vulnerability",
      "CVE-2025-66478 Next.js",
      "React Flight protocol deserialization",
    ],
    breachSummary: {
      incident: "React2Shell (CVE-2025-55182 / merged CVE-2025-66478) React Server Components RCE",
      whatHappened:
        "Disclosed on December 3, 2025 with a maximum CVSS 10.0 score, CVE-2025-55182 allows unauthenticated remote code execution via a single crafted HTTP request to React Server Components, leading to immediate active exploitation and CISA KEV listing on December 5, 2025.",
      whyItHappened:
        "React Server Components packages 19.0.0, 19.1.0, 19.1.1, and 19.2.0 (react-server-dom-webpack, -parcel, and -turbopack) unsafely deserialized untrusted Flight protocol payloads, enabling prototype pollution and arbitrary server-side code execution even without custom Server Function endpoints.",
      affected:
        "react-server-dom-webpack, react-server-dom-parcel, react-server-dom-turbopack 19.0.0–19.2.0 and frameworks bundling them (Next.js App Router, React Router, Waku)",
      dateOrWindow: "Disclosed December 3, 2025; CISA KEV added December 5, 2025",
    },
    body: [
      {
        type: "p",
        text: "React2Shell—formally tracked as CVE-2025-55182—is the vulnerability that ruined a lot of December 2025 holiday release freezes. When React disclosed this pre-authentication remote code execution flaw on December 3, 2025 with a CVSS 10.0 score, security teams barely had time to finish reading the advisory before automated scanners started knocking on every Server Function endpoint on the public internet. Two days later, CISA added CVE-2025-55182 to its Known Exploited Vulnerabilities catalog.",
      },
      {
        type: "p",
        text: "Still, 'we use React' is a terrible way to triage exposure. React2Shell lives inside React Server Components (RSC), not inside every browser bundle rendering buttons in Chrome. Before you wake up half the engineering org at midnight, you need a crisp answer to two grounded questions: what exact server packages are actually running in your deployed artifacts, and how do you verify exposure without falling for misleading browser fingerprints?",
      },
      { type: "h2", text: "Why React2Shell hit so hard across JavaScript stacks" },
      {
        type: "p",
        text: "Every few years, a serialization bug reminds web engineers that turning raw HTTP input back into live runtime objects is playing with nitroglycerin. Java had Log4Shell. PHP had decades of `unserialize()` horror stories. In December 2025, JavaScript got its own marquee reminder inside the React Flight protocol.",
      },
      {
        type: "p",
        text: "React Server Components communicate between client and server using the Flight wire format—a compact, streaming text protocol designed to serialize component trees, promises, and references to Server Functions. When a client triggers a server-side action or Flight request, the server decodes incoming chunks back into JavaScript values before handing them off to application logic.",
      },
      {
        type: "p",
        text: "In vulnerable React 19 releases, that Flight deserializer failed to validate incoming reference structures safely. Microsoft Security Blog and NVD analyses explain how a single crafted HTTP POST payload could abuse prototype-chain lookups and gadget paths during decoding, escalating straight into arbitrary JavaScript execution inside the Node.js server process—zero login cookie required.",
      },
      { type: "h3", text: "Inside the Flight wire format: why a single POST worked" },
      {
        type: "p",
        text: "If you open Chrome DevTools Network tab on a modern App Router site and click a button wired to a Server Function, you won't see friendly JSON like `{\"action\": \"saveProfile\"}`. Instead, you see `multipart/form-data` or `text/plain` chunks formatted in React's Flight syntax: numbered rows like `1:\"$@2\"` or `0:[\"$\",\"$L3\",null,{...}]` paired with a `Next-Action` header.",
      },
      {
        type: "p",
        text: "Those `$`-prefixed tokens tell the server-side Flight runtime how to resolve references across chunks—object properties, bound arguments, Promises, and module exports. In `react-server-dom-webpack`, `-parcel`, and `-turbopack` versions `19.0.0`, `19.1.0`, `19.1.1`, and `19.2.0`, missing validation allowed crafted property paths (including `__proto__` or constructor-style chain traversal) to reach dangerous JavaScript gadgets during chunk resolution. Notice why that terrified defenders: no session cookie, no CSRF token, and no tricky race condition stood between an anonymous scanner and `child_process` inside your Node container.",
      },
      { type: "h3", text: "The part that caught teams off guard: no Server Actions needed" },
      {
        type: "p",
        text: "Here is where a hypothetical engineering standup goes sideways. Someone looks at `src/app/` and says, 'Relax, we didn't write a single `'use server'` function anywhere in our codebase.' Ten minutes later, an incident responder points out that the framework still mounts RSC Flight handling whenever Server Components are enabled.",
      },
      {
        type: "p",
        text: "React's own advisory makes this explicit: an application that supports React Server Components can be vulnerable *even if the developer never intentionally implemented custom Server Function endpoints*. Why? Because the vulnerable Flight decoding machinery sits inside the underlying `react-server-dom-*` runtime itself. On the flip side, pure client-side React SPAs—Vite or legacy Create React App bundles shipped as static HTML/JS to an S3 bucket or CDN with zero RSC server runtime—fall completely outside React2Shell's scope.",
      },
      {
        type: "table",
        caption: "React2Shell (CVE-2025-55182) affected scope vs. non-affected React setups",
        head: ["Deployment Type", "Core Packages Involved", "CVE-2025-55182 Status", "First Action"],
        rows: [
          ["React 19 RSC server (Webpack / Turbopack / Parcel)", "react-server-dom-webpack, -turbopack, -parcel (19.0.0, 19.1.0, 19.1.1, 19.2.0)", "Directly affected (CVSS 10.0 RCE)", "Upgrade to currently supported patched framework/React release"],
          ["Next.js App Router (affected canary/15/16 lines)", "Bundled RSC runtime (originally tracked as duplicate CVE-2025-66478)", "Affected via bundled RSC runtime", "Follow Next.js patch table & redeploy"],
          ["React Router / Waku / custom RSC frameworks", "Upstream react-server-dom-* in dependency graph", "Affected if vulnerable version resolves", "Inspect lockfile & resolved build output"],
          ["Static React SPA (Vite / CSR only, no RSC server)", "react, react-dom only (no react-server-dom-*)", "Outside advisory scope", "Document exclusion; keep routine dependency hygiene"],
        ],
      },
      { type: "h2", text: "What happened with CVE-2025-66478 and why two IDs float around" },
      {
        type: "p",
        text: "If your vulnerability scanner or Jira history mentions `CVE-2025-66478` alongside `CVE-2025-55182`, you aren't losing your mind—and you don't necessarily have two separate unpatched backdoors. Initially, Next.js tracked its downstream exposure under `CVE-2025-66478` because Next.js bundles React's server rendering internals directly rather than pulling vanilla npm peer packages.",
      },
      {
        type: "p",
        text: "NVD and MITRE later marked `CVE-2025-66478` as a duplicate of `CVE-2025-55182` so defenders wouldn't split tracking across two records for the same root Flight deserialization flaw. Still, older compliance spreadsheets, vendor bulletins, and ticket templates reference both strings. Keep both identifiers in your search filter when auditing historical remediation tickets so an old `CVE-2025-66478` waiver doesn't hide an unpatched preview site.",
      },
      {
        type: "quote",
        text: "Do not rely on hosting-provider mitigations alone—patch the underlying React Server Components and framework dependencies across every reachable deployment.",
        attribution: "Paraphrase of official React & Vercel React2Shell remediation guidance",
      },
      { type: "h2", text: "Why checking package.json isn't checking production" },
      {
        type: "p",
        text: "Ask a developer which version of React runs in production and they'll almost always open `package.json` on `main`. That habit causes more false confidence during CVE sprints than almost any other mistake. A caret range like `^19.1.0` tells you what npm *might* have resolved six months ago when your lockfile was generated, not what compiled into Tuesday's Docker image.",
      },
      {
        type: "p",
        text: "Worse, frameworks like Next.js vendor or bundle React server internals inside their own release artifacts. Even if `package.json` shows `react: 19.2.1`, a stale framework version, a forgotten monorepo workspace (`apps/admin` vs `apps/web`), or an unpatched preview branch still serving traffic on Vercel, Render, or Kubernetes can keep vulnerable Flight code wide open on the internet.",
      },
      { type: "h3", text: "A four-step inventory that survives an audit" },
      {
        type: "ol",
        items: [
          "List every externally reachable surface first: primary domains, regional aliases, staging portals, marketing microsites, and auto-generated preview URLs. Assign an actual human owner to every row—orphan apps are where critical CVEs camp out for months.",
          "Inspect the resolved dependency tree and lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, or container `node_modules`) from the exact commit deployed to each environment. Record both top-level framework versions and any resolved `react-server-dom-*` entries.",
          "If your hosting platform builds or wraps dependencies dynamically, inspect the build manifest or artifact metadata rather than guessing from source code alone.",
          "Compare each artifact against current official advisories—not just December 2025's minimum versions—and attach the build SHA or deployment ID directly to the ticket.",
        ],
      },
      {
        type: "p",
        text: "Notice what happens if you skip step one. Imagine an e-commerce team patches `storefront-prod` within four hours of disclosure and pops champagne on Slack. Meanwhile, `legacy-checkout-v2.company-preview.app`—spun up for a summer Q3 partner demo and forgotten in DNS—keeps running `next@15.x` with unpatched RSC until automated crypto-miner bots notice it three days later. Threat actors don't care which subdomain your architecture diagram calls 'primary.'",
      },
      { type: "h3", text: "Practical commands to inspect built artifacts and monorepos" },
      {
        type: "p",
        text: "Reading `package.json` with your eyes is optional; interrogating the resolved lockfile and container filesystem is mandatory. If your app ships inside a Node.js container or Next.js standalone build, you can verify exact installed versions in seconds without guessing what `^19.1.0` resolved to six weeks ago:",
      },
      {
        type: "ul",
        items: [
          "In npm workspaces: run `npm ls react react-dom react-server-dom-webpack react-server-dom-turbopack next --all` from the repository root so nested monorepo apps don't hide behind the root workspace's clean version.",
          "In pnpm monorepos: run `pnpm why react-server-dom-webpack -r` and `pnpm why next -r` across every workspace package, then check `pnpm-lock.yaml` directly for any lingering `19.0.0`, `19.1.0`, `19.1.1`, or `19.2.0` entries.",
          "Inside an already-built Docker image or `.next/standalone` bundle: inspect `node_modules/react-server-dom-webpack/package.json` (or `node_modules/next/dist/compiled/react-server-dom-webpack/package.json` where framework-bundled) inside the actual image layer serving production traffic.",
          "On PaaS hosts where you don't own the build container: pull the deployment's build log or SBOM artifact from your platform dashboard and record the deployment UID alongside the resolved framework version.",
        ],
      },
      {
        type: "p",
        text: "Watch out for the classic monorepo trap: your primary `apps/web` portal gets bumped to a clean release, while `apps/internal-docs` or `apps/partner-onboarding` sits in the same repository pinned to an older canary via a separate `package.json` or forgotten `overrides` block. Checking with `-r` or `--all` catches those sibling stragglers before an external scanner does.",
      },
      { type: "h3", text: "What about reverse proxies, CDNs, and WAF bypasses?" },
      {
        type: "p",
        text: "During the first 48 hours after React2Shell dropped, dozens of cloud WAF vendors pushed emergency managed rules blocking obvious `__proto__` or `constructor` substrings inside `Next-Action` requests. Those rules caught script kiddies pasting public tweets into `curl`. Yet seasoned pentesters bypassed naive string-matching WAF rules within hours using multipart boundary variations, UTF-16/Unicode escaping inside JSON chunks, chunked transfer encoding, or gzipped request bodies that the origin Node server happily decompressed while the edge filter skipped inspection.",
      },
      {
        type: "p",
        text: "Even more subtly, check whether your origin server's raw IP address or cloud provider's default hostname (`your-app.fly.dev`, `your-service.onrender.com`, or an AWS ALB DNS name) answers HTTPS requests directly without passing through Cloudflare or Fastly. If an attacker connects straight to the origin load balancer, your fancy edge WAF rules sit completely on the sidelines. Restricting origin ingress to your CDN's verified IP ranges or mTLS authenticated origin pulls closes that bypass—though upgrading React Server Components remains the real cure.",
      },
      { type: "h2", text: "Staging, previews, and multi-runtime traps" },
      {
        type: "p",
        text: "Think through every weird corner of your hosting footprint before closing a React2Shell audit. Do you run an older canary branch deployed for QA reviewers on `staging-v2`? Did marketing launch an experimental product microsite on a free PaaS account six months ago using a React 19 starter template? What about self-hosted Docker Compose stacks sitting behind an internal corporate VPN that a contractor once exposed on a public test domain?",
      },
      {
        type: "p",
        text: "Every single one of those side projects counts. Worse, preview deployments frequently share non-production—or lazily copied production—environment variables, Slack webhook URLs, and test database snapshots containing real customer emails. Treating preview environments as harmless toys is how teams lose sensitive data three weeks after their main domain passed every check. Put an explicit expiry policy on preview URLs, require SSO or deployment protection on non-production domains, and verify resolved `react-server-dom-*` versions across every active project in your Git organization.",
      },
      { type: "h3", text: "Communicating status accurately to leadership and customers" },
      {
        type: "p",
        text: "When executives or enterprise customers send over a React2Shell security questionnaire, resist giving a breezy one-word 'Unaffected' reply unless you actually inspected the artifact inventory. Write down clear, auditable status buckets instead: (1) pure client-side React SPAs with zero RSC runtime (documented out of scope with build evidence), (2) RSC-enabled apps verified patched to a supported 2026 baseline with deployment IDs and timestamps, and (3) environments pending verification or decommission. Precise honesty builds way more trust during an industry-wide CVE wave than hand-waving.",
      },
      { type: "h3", text: "Comparing SCA, configuration review, and dynamic checks" },
      {
        type: "table",
        caption: "What each verification method actually proves for CVE-2025-55182",
        head: ["Evidence Layer", "What It Proves", "What It Misses", "Best Role in Closure"],
        rows: [
          ["Lockfile / container SBOM (SCA)", "Exact resolved `react-server-dom-*` and Next.js versions in the build", "Whether a forgotten preview or stale replica still serves an older image", "Primary proof that code artifacts carry the fix"],
          ["Deployment & routing inventory", "Which domains, previews, and origins route traffic to which build ID", "Whether application-level security headers or auth routes have other gaps", "Guarantees full fleet coverage with zero orphan hosts"],
          ["WAF / edge rule review", "Whether temporary HTTP filtering is active on primary hostnames", "Direct-to-origin bypasses and novel Flight encoding mutations", "Interim speed bump only—never replaces patching"],
          ["Dynamic website scan (DAST)", "Observable runtime posture, exposed routes, headers, and supported checks", "Internal package versions hidden behind clean 200 OK responses", "Complements SBOM proof with live surface testing"],
        ],
      },
      {
        type: "p",
        text: "Notice how those four rows interlock. If you only run a dynamic scan, an unpatched server behind a CDN looks suspiciously clean until someone hits the right Flight endpoint. If you only read `package.json`, a forgotten staging deployment stays exposed while `main` looks spotless. Putting SBOM proof, deployment mapping, and live surface scanning in the same remediation ticket gives both engineers and auditors something they can actually verify six months later.",
      },
      {
        type: "p",
        text: "One last tip from teams that survived December 2025 without pulling all-nighters: automate a nightly dependency check that diffs resolved lockfiles across every production container image against NVD and GitHub Advisory Database feeds, and alert Slack whenever a CVSS 9.0+ JavaScript server dependency appears. You can't stop upstream frameworks from shipping bugs, yet knowing within ten minutes which three containers out of forty actually bundle `react-server-dom-webpack` turns a chaotic midnight scramble into a calm, boring patch deploy.",
      },
      { type: "h2", text: "Why public headers and homepage scans lie about React versions" },
      {
        type: "p",
        text: "Plenty of teams try to shortcut dependency discovery by curling their own homepage and grepping headers or JavaScript chunks. Let's be blunt about why passive fingerprinting fails both ways.",
      },
      {
        type: "p",
        text: "First, stripping `X-Powered-By: Next.js` or sitting behind Cloudflare hides framework headers without changing a single byte of the Flight parser on your origin server. A clean homepage returning `200 OK` tells you the server is awake—nothing more. Second, minification and CDN caching frequently serve older or cached client chunks that either exaggerate or conceal what runs inside the backend container.",
      },
      {
        type: "p",
        text: "On the other side, avoid downloading random 'CVE-2025-55182 exploit checker' Python scripts off GitHub and firing them at production without authorization and code review. Every major RCE brings out opportunistic PoC repos containing backdoors or destructive payloads that crash worker processes (`child_process.execSync('id')` looks harmless until your WAF logs light up like a Christmas tree or a sketchy script exfiltrates your `.env` file). Whenever you lack artifact version evidence, mark the environment status honestly as *unknown* until the service owner pulls the build manifest.",
      },
      { type: "h2", text: "Patching past historical minimums and verifying the rollout" },
      {
        type: "p",
        text: "When React first published the December 3, 2025 advisory, the minimum patched versions were `19.0.1`, `19.1.2`, and `19.2.1`. Do not aim for those numbers today. Why? Because within weeks of React2Shell, researchers hammering on the same Flight decoder uncovered follow-up denial-of-service and source-code exposure vulnerabilities (`CVE-2025-55183`, `CVE-2025-55184`, `CVE-2025-67779`, and later `CVE-2026-23864`), pushing the fixed baseline up to `19.0.4`, `19.1.5`, `19.2.4`, and subsequent framework security releases throughout 2026.",
      },
      {
        type: "p",
        text: "Aiming for the oldest minimum patch in a December blog post is like buying a 2025 umbrella with two holes already patched in January 2026. Always pick the current supported patch line for your React and framework branch, rebuild the full container or deployment bundle cleanly, and verify the running deployment ID.",
      },
      { type: "h3", text: "Post-patch verification and secret rotation" },
      {
        type: "p",
        text: "Upgrading a lockfile on GitHub leaves your live server completely unchanged until CI finishes, deploys, and drains old containers. Once the new build serves 100% of traffic across every region and replica, smoke-test sign-in flows, dynamic RSC routes, and Server Actions so functional regressions don't force an accidental rollback to the vulnerable image.",
      },
      {
        type: "p",
        text: "Just as critical: Next.js and security responders explicitly advised rotating application secrets after patching if an affected deployment sat exposed to the internet during active exploitation windows. Think about why. Because CVE-2025-55182 grants pre-auth code execution inside the Node.js process, any environment variable sitting in `process.env`—database passwords, JWT signing keys, Stripe secret keys, cloud IAM tokens—was one HTTP POST away from being read before you patched. Patching closes the door; rotating secrets ensures nobody kept a spare key from last Tuesday.",
      },
      {
        type: "ul",
        items: [
          "Check server logs, WAF alerts, and process telemetry from December 3, 2025 onward for anomalous POST requests carrying `Next-Action` or malformed Flight payloads, unexpected outbound connections, or suspicious child shells (`sh`, `curl`, `wget`, crypto miners).",
          "Keep patch verification separate from compromise forensics: deploying `19.2.4` proves today's code is updated, not that yesterday's container stayed untouched.",
          "Restrict WAF rules as temporary speed bumps, never permanent fixes—Vercel's own bulletin noted WAF rules mitigate known patterns but cannot promise protection against every parser bypass.",
          "Retire stale preview deployments and unused branch aliases rather than keeping zombie apps around as future patch debt.",
        ],
      },
      { type: "h3", text: "What active React2Shell exploitation looked like in the wild" },
      {
        type: "p",
        text: "Microsoft Security Blog's telemetry from December 2025 illustrates why half-measures didn't hold up. Within days of disclosure, automated scanners probed vulnerable endpoints across both Linux and Windows hosts. Initial noise came from curious researchers running harmless `whoami` or DNS callback checks, but opportunistic threat actors pivoted immediately to dropping XMRig coin miners, persistent reverse shells, and credential harvesters targeting cloud metadata endpoints and `.env` secrets.",
      },
      {
        type: "p",
        text: "Think about what happens on an unpatched AWS ECS task or Kubernetes pod if an attacker lands code execution for even thirty seconds. Before your CPU alarm even triggers for a coin miner, a 10-line script can query `http://169.254.169.254/latest/meta-data/iam/security-credentials/` (if IMDSv1 isn't disabled), dump `process.env` over DNS or HTTPS, and grab database URLs, Stripe keys, and OAuth client secrets. That is why rotating credentials *after* deploying the patched build isn't paranoia—it's basic blast-radius hygiene whenever an unauthenticated RCE sat exposed after December 3.",
      },
      { type: "h3", text: "Seven forensic questions if you patched late" },
      {
        type: "ol",
        items: [
          "When was the vulnerable deployment first reachable from the public internet, and when did the patched artifact finish draining old pods?",
          "Do reverse-proxy or CDN logs show POST requests containing `Next-Action` headers, `multipart/form-data` bodies with `$` Flight tokens, or unusual `500` bursts hitting non-action routes?",
          "Did outbound firewall, NAT gateway, or VPC Flow Logs record unexpected connections to raw IP addresses, Pastebin-like hosts, mining pools, or unfamiliar webhook domains?",
          "Were any new SSH authorized keys, cron entries, systemd units, or unexpected background processes created on persistent VMs (or non-ephemeral build hosts)?",
          "Could the Node.js process reach cloud instance metadata (IMDSv1/v2), Kubernetes service account tokens, or production database read/write credentials?",
          "Did CI/CD audit logs show unauthorized container pushes, GitHub token exports, or deployment rollbacks during the exposure window?",
          "Were all reachable environment variables, API tokens, and signing keys rotated *after* the clean, patched artifact replaced every old instance?",
        ],
      },
      {
        type: "p",
        text: "If you run immutable, ephemeral containers behind strict egress rules and rotate secrets cleanly from a separate trusted session after patching, recovering from late patching stays manageable. If you run long-lived VMs where nobody checked outbound egress logs since 2024, treat late-patched servers with much higher suspicion and call in your incident-response lead before declaring victory.",
      },
      { type: "h2", text: "How website security scans fit into a React2Shell check" },
      {
        type: "p",
        text: "Teams often ask whether running an external website scanner can replace digging through monorepo lockfiles. The honest engineering answer is no—they answer complementary questions, and treating them as interchangeable creates dangerous blind spots.",
      },
      {
        type: "p",
        text: "Dependency and artifact inspection (SCA / lockfile checks) answers whether a vulnerable `react-server-dom-*` version is compiled into your server build. Configuration review answers whether RSC routes are exposed and whether temporary WAF rules cover every hostname, including origin bypass paths. Dynamic website scanning answers what your live application exposes over HTTP today—misconfigured headers, exposed endpoints, auth gaps, or injection weaknesses across reachable routes.",
      },
      {
        type: "p",
        text: "A clean dynamic scan that checks supported web behaviors does not independently prove a server is free of CVE-2025-55182 unless a dedicated, validated check for that CVE ran against every applicable endpoint. Pair external scanning with deployed dependency proof so your security ticket rests on real artifact evidence rather than optimistic assumptions.",
      },
      {
        type: "callout",
        text: "Run a MyPentest scan on a site you own or are authorized to test to review supported website security checks. React2Shell-specific detection is not confirmed by general runtime checks here; combine external scanning with deployed dependency evidence and the official React/Next.js advisories to verify CVE-2025-55182 status, and keep unverified hosts marked unknown.",
      },
    ],
    related: [
      { label: "Run supported website security checks", href: "/mypentest" },
      { label: "RSC denial of service and source disclosure follow-up", href: "/blog/react-server-components-dos-source-code-exposure" },
      { label: "Verify a React or Next.js security patch in production", href: "/blog/verify-react-nextjs-security-patch-production" },
      { label: "Official React security advisory: CVE-2025-55182", href: reactRce },
      { label: "NVD record: CVE-2025-55182", href: "https://nvd.nist.gov/vuln/detail/CVE-2025-55182" },
      { label: "Official Next.js React2Shell advisory", href: "https://nextjs.org/blog/CVE-2025-66478" },
      { label: "Vercel React2Shell bulletin and WAF guidance", href: "https://vercel.com/kb/bulletin/react2shell" },
      { label: "CISA Known Exploited Vulnerabilities Catalog", href: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" },
    ],
  },
  {
    slug: "react-server-components-dos-source-code-exposure",
    title: "React Server Components DoS & Code Exposure",
    description:
      "Why an early React2Shell patch may leave separate RSC issues open: review CVE-2026-23864, denial of service, and source code exposure fixes.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 16,
    keywords: [
      "React Server Components DoS",
      "CVE-2026-23864",
      "CVE-2025-55183 source code exposure",
      "CVE-2025-55184 Flight DoS",
      "CVE-2025-67779 React",
      "React 19.2.4 security patch",
    ],
    breachSummary: {
      incident:
        "React Server Components Follow-Up DoS & Source Code Exposure (CVE-2025-55183, CVE-2025-55184, CVE-2025-67779, CVE-2026-23864)",
      whatHappened:
        "Disclosed December 11, 2025 and updated January 26, 2026, four follow-up RSC vulnerabilities expose unauthenticated denial-of-service vectors (CVSS 7.5) and Server Function source-code leaks (CVSS 5.3) across React 19 apps.",
      whyItHappened:
        "Post-React2Shell security research uncovered incomplete protections in React Flight protocol deserialization—permitting crafted nested/self-referential structures to hang or OOM Node.js processes—plus unsafe Server Function stringification returning source text.",
      affected:
        "react-server-dom-webpack, react-server-dom-parcel, react-server-dom-turbopack prior to 19.0.4, 19.1.5, and 19.2.4 (initial December 2025 patches were incomplete)",
      dateOrWindow: "Initial advisory December 11, 2025; follow-up update January 26, 2026",
    },
    body: [
      {
        type: "p",
        text: "Closing a React2Shell ticket in early December 2025 felt great—right up until security researchers poked harder at the exact same React Server Components code and uncovered a second wave of bugs. On December 11, 2025, React published a follow-up advisory covering denial of service and source code exposure, then updated that advisory again on January 26, 2026 after earlier DoS fixes proved incomplete. If your compliance dashboard still shows 'React patched Dec 4' and calls it a year, you likely missed `CVE-2026-23864` and its siblings.",
      },
      {
        type: "p",
        text: "None of these follow-up vulnerabilities grant remote code execution, and React confirmed the original React2Shell RCE fix held firm against shell execution. Still, crashing every Node.js worker with a single malformed HTTP request or leaking internal business logic out of a Server Function isn't anyone's idea of a relaxing Tuesday. Let's unpack what each CVE does, why the December patches needed a January redo, and how to prove your current builds are actually clear.",
      },
      { type: "h2", text: "Breaking down the four follow-up CVEs" },
      {
        type: "p",
        text: "When a critical CVSS 10.0 bug like React2Shell hits an ecosystem, hundreds of vulnerability hunters immediately download the patch diff and audit every line next to it. That's healthy open-source scrutiny—and almost guaranteed to shake loose adjacent parser edge cases. Here, researchers found two distinct classes of trouble inside `react-server-dom-webpack`, `react-server-dom-parcel`, and `react-server-dom-turbopack`.",
      },
      {
        type: "table",
        caption: "Follow-up React Server Components vulnerabilities after React2Shell",
        head: ["CVE Identifier", "Class", "CVSS", "Mechanism & Prerequisite", "Resolved Baseline"],
        rows: [
          ["CVE-2025-55184", "Denial of Service", "7.5 High", "Malicious Flight payload (e.g., self-referential Promise / cyclic structure) hangs or loops deserializer", "Superseded by 19.0.4 / 19.1.5 / 19.2.4"],
          ["CVE-2025-67779", "Denial of Service", "7.5 High", "Incomplete fix bypass for CVE-2025-55184 resource exhaustion in Flight decoding", "Superseded by 19.0.4 / 19.1.5 / 19.2.4"],
          ["CVE-2026-23864", "Denial of Service", "7.5 High", "Additional crafted RSC HTTP payloads causing memory exhaustion, CPU spikes, or OOM crashes", "19.0.4, 19.1.5, 19.2.4 (Jan 26, 2026)"],
          ["CVE-2025-55183", "Source Code Exposure", "5.3 Medium", "Crafted request tricks a Server Function that explicitly or implicitly stringifies an argument into returning function source text", "19.0.4, 19.1.5, 19.2.4 (plus downstream fixes)"],
        ],
      },
      {
        type: "p",
        text: "Notice how frustrating `CVE-2025-67779` and `CVE-2026-23864` were for release managers. You upgraded to `19.0.2` or `19.2.2` in December, checked off the DoS ticket, and then January brought word that an attacker could tweak the payload shape and hang Node.js all over again. That's why tracking advisory *revision dates* matters just as much as the initial publication date.",
      },
      { type: "h3", text: "How the React Flight patch timeline shifted three times" },
      {
        type: "p",
        text: "To see how easily enterprise vulnerability dashboards drift out of sync, trace the exact sequence of React 19 security releases between early December 2025 and late January 2026:",
      },
      {
        type: "ol",
        items: [
          "December 3, 2025 (`19.0.1`, `19.1.2`, `19.2.1`): Emergency React2Shell RCE fix stops pre-auth prototype pollution and code execution (`CVE-2025-55182`).",
          "December 11, 2025 (`19.0.2` / `19.0.3`, `19.1.3` / `19.1.4`, `19.2.2` / `19.2.3`): Initial DoS (`CVE-2025-55184`) and source-code disclosure (`CVE-2025-55183`) fixes ship—followed quickly by `CVE-2025-67779` when researchers bypass the first DoS guard.",
          "January 26, 2026 (`19.0.4`, `19.1.5`, `19.2.4`): Updated advisory hardens Flight deserialization against additional memory-exhaustion and loop vectors tracked under `CVE-2026-23864`.",
        ],
      },
      {
        type: "p",
        text: "Every single time an upstream parser gets patched incrementally under intense researcher scrutiny, teams that rush out an emergency bump on day one and never revisit the advisory thread end up stranded on an incomplete intermediate release. Bookmarking the vendor's living advisory page—and scanning container SBOMs continuously against updated NVD/GHSA feeds—catches those quiet mid-January revisions before a customer notices your API timing out.",
      },
      { type: "h2", text: "How Flight protocol DoS knocks over a Node.js server" },
      {
        type: "p",
        text: "To appreciate why a tiny HTTP body can topple a beefy 8-vCPU container, remember Node.js's greatest strength and biggest Achilles' heel: a single-threaded event loop. In Go or Java, one stuck request thread might just waste one thread while sibling threads keep serving healthy traffic (until memory fills up). In Node.js, anything that traps the main thread in synchronous work—or balloons heap allocations uncontrollably—freezes the entire process for *every* user connected to that replica.",
      },
      {
        type: "p",
        text: "Under `CVE-2025-55184`, `CVE-2025-67779`, and `CVE-2026-23864`, crafted Flight payloads fed deeply nested or cyclic structures—such as self-referential Promise patterns—into the React server deserializer. While resolving those references, the parser either spun into runaway recursion/infinite loops or allocated heap memory until V8 threw a fatal out-of-memory error (`FATAL ERROR: Reached heap limit Allocation failed`).",
      },
      { type: "h3", text: "Triage notes when latency spikes in production" },
      {
        type: "p",
        text: "Before you assume an attacker is hitting `CVE-2026-23864` every time PagerDuty chirps at 3 p.m., separate generic traffic overload from RSC-targeted exhaustion. Normal Black Friday rushes elevate CPU alongside legitimate `200 OK` page views, database queries, and upstream API latencies. By contrast, a Flight deserialization DoS typically shows weird fingerprints:",
      },
      {
        type: "ul",
        items: [
          "Sudden event-loop stalls or Pod OOMKills (`Exit Code 137`) triggered by a tiny volume of POST requests carrying `Next-Action` or `Accept: text/x-component` headers rather than heavy search/checkout traffic.",
          "Repeated hits from a narrow set of ASNs or scraper user-agents targeting Server Function endpoints while database CPU stays suspiciously idle.",
          "Node.js workers hitting 100% single-core saturation inside RSC deserialization stack frames before Kubernetes restarts the container in a crash loop.",
        ],
      },
      {
        type: "p",
        text: "Preserve request timestamps, reverse-proxy access logs, pod crash metrics, and the exact deployed image SHA before wiping containers. And whatever you do, don't test a DoS PoC against your own live production storefront just to 'see if it crashes.' Nothing ends a calm week faster than self-inflicting an outage on your own checkout cluster.",
      },
      { type: "h3", text: "Why container limits and WAF timeouts don't cure the bug" },
      {
        type: "p",
        text: "Platform engineers sometimes ask whether lowering reverse-proxy request timeouts (say, Nginx `proxy_read_timeout 10s`) or tightening Kubernetes memory limits solves Flight DoS without upgrading React. Short answer: it reduces blast duration slightly, yet leaves your availability wide open.",
      },
      {
        type: "p",
        text: "Why? Because Nginx dropping the client socket at 10 seconds does *not* interrupt synchronous V8 work or runaway Promise allocation inside the Node.js event loop. Worse, if one malformed payload pushes a 512 MB container past its `NODE_OPTIONS=--max-old-space-size` cap, the entire Pod OOMKills—severing connections for 400 innocent users who happened to share that replica at the same instant. With a tiny script sending ten requests per minute across your load balancer, an unauthenticated attacker can keep every replica permanently cycling in `CrashLoopBackOff`. Patching the Flight decoder in `19.0.4` / `19.1.5` / `19.2.4` (and downstream framework releases) is the only clean cure.",
      },
      { type: "h2", text: "How CVE-2025-55183 exposes Server Function source code" },
      {
        type: "p",
        text: "Now let's shift to the sneakier cousin in this advisory: `CVE-2025-55183` (CVSS 5.3). Developers usually expect source code in `src/app/actions.ts` to stay strictly on the server—only the compiled return value is supposed to cross the wire back to the browser.",
      },
      {
        type: "p",
        text: "Under `CVE-2025-55183`, if an application contains a Server Function that explicitly or implicitly turns a passed argument into a string—think logging an input via template literal `` `Lookup failed for ${query}` `` or calling `String(arg)` / `arg.toString()`—an unauthenticated attacker could craft a Flight request passing a reference to *another* compiled Server Function as that argument. JavaScript's `Function.prototype.toString()` happily obliged, returning the raw compiled source code of that server function right inside the HTTP response.",
      },
      {
        type: "quote",
        text: "Never assume a source-disclosure CVE automatically leaked every environment variable—or assume it's harmless without checking whether secrets were hardcoded into Server Functions.",
        attribution: "BugSnaps triage principle for CVE-2025-55183",
      },
      { type: "h3", text: "Does CVE-2025-55183 leak process.env secrets?" },
      {
        type: "p",
        text: "Here is a critical nuance that keeps incident teams from overreacting or underreacting. Returning the JavaScript text of `async function createInvoice(...) { const key = process.env.STRIPE_KEY; ... }` reveals the literal identifier `process.env.STRIPE_KEY`—it does *not* magically interpolate runtime environment variable values at `toString()` time unless a secret was literally hardcoded as a string constant inside the function body (or bundled/inlined as a literal by your build toolchain).",
      },
      {
        type: "p",
        text: "Wait—what *does* leak, and when should you rotate keys anyway? First, proprietary business logic, internal endpoint URLs, SQL table structures, hidden feature flags, or validation secrets compiled directly into the Server Function body can spill straight into an attacker's `curl` output. Second, some bundlers or custom build plugins inline configuration literals at compile time (`const API_SECRET = 'sk_live_...'` or `define` replacements). Audit every `'use server'` file in your repo:",
      },
      {
        type: "ol",
        items: [
          "Check whether any Server Function reads arguments and interpolates them into strings, errors, SQL logs, or template literals (`${input}` or `String(input)`).",
          "Inspect compiled server build chunks to see whether any API keys, HMAC salts, webhook secrets, or internal admin tokens were compiled as string literals inside Server Functions rather than loaded dynamically from `process.env`.",
          "If hardcoded secrets or sensitive internal logic sat inside a vulnerable deployment, rotate those credentials and review access logs alongside upgrading React.",
        ],
      },
      { type: "h3", text: "A concrete example of accidental source exposure" },
      {
        type: "p",
        text: "To see how mundane code triggers `CVE-2025-55183`, imagine a Server Function written by a totally conscientious developer: `export async function submitSupportTicket(topic: string) { logger.info('Ticket topic: ' + topic); ... }`. In TypeScript, `topic` is typed as a `string`, so the author assumes JavaScript will always receive text.",
      },
      {
        type: "p",
        text: "Remember, TypeScript types evaporate at compile time. Over the wire, React's Flight deserializer reconstructs references dynamically. If an unauthenticated caller supplies a reference pointing to `processPaymentInternal` instead of a plain string, `'Ticket topic: ' + topic` implicitly invokes `Function.prototype.toString()` on `processPaymentInternal`! If that stringified message ever bounces back in a validation error (`Invalid topic: function processPaymentInternal(...) { ... }`) or Server Function return payload, the caller walks away with your server-side function implementation.",
      },
      {
        type: "p",
        text: "Now look at the defense-in-depth lesson that lasts even after patching React: never embed secrets directly as string constants in source files, never reflect raw exception messages or interpolated arguments straight back into client-visible responses, and enforce runtime schema validation (like `zod` with `z.string()`) at the boundary of every `'use server'` function so unexpected non-string objects fail fast before touching business logic.",
      },
      { type: "h3", text: "Auditing build outputs for accidentally inlined secrets" },
      {
        type: "p",
        text: "Curious whether your own Server Functions could leak anything sensitive if an older container ran unpatched before January 26? Don't stare only at TypeScript source files—look at the compiled `.next/server` or server build output! Build tools like Webpack, Turbopack, and esbuild routinely inline constants (`process.env.NEXT_PUBLIC_*`, `define` macro replacements, or static config objects imported from `lib/constants.ts`) straight into the compiled function string.",
      },
      {
        type: "p",
        text: "If a colleague accidentally imported a helper holding a hardcoded webhook secret, internal staging URL, or signing salt into a Server Function module, `Function.prototype.toString()` returns that compiled string literal verbatim. Running a quick grep across compiled server bundles for high-entropy strings, API prefixes (`sk_`, `ghp_`, `AIza`), or internal hostnames tells you immediately whether `CVE-2025-55183` carried secret-exposure risk or strictly proprietary-code risk.",
      },
      { type: "h2", text: "Designing resilient Server Functions against availability and disclosure bugs" },
      {
        type: "p",
        text: "Patches fix today's parser flaw, yet architectural guardrails protect you against the *next* Flight-protocol advisory before it drops. Treat every Server Function endpoint (`'use server'`) with the exact same paranoia you already apply to public REST or GraphQL endpoints:",
      },
      {
        type: "ul",
        items: [
          "Validate authentication and authorization *inside* every Server Function itself—never assume UI hiding or client-side routing prevents an unauthenticated POST request carrying a `Next-Action` header.",
          "Enforce strict schema parsing (`zod`, `valibot`, or explicit `typeof` checks) on every parameter before logging, stringifying, or passing inputs downstream.",
          "Keep request body size limits sane at your reverse proxy or framework config (`serverActions.bodySizeLimit` in Next.js) so oversized multipart payloads drop at the edge before Node.js buffers them into V8 heap memory.",
          "Attach per-IP and per-session rate limiting on POST mutations and Server Action paths, plus structured memory/event-loop-lag alerts (`nodejs_eventloop_lag_seconds`) so you spot abnormal deserialization stalls early.",
          "Separate sensitive internal workflows (billing settlement, admin exports, IAM provisioning) onto isolated backend services with explicit service-to-service auth rather than mixing everything into public storefront Server Functions.",
        ],
      },
      { type: "h3", text: "How to handle customer questionnaires about React 19 follow-up CVEs" },
      {
        type: "p",
        text: "Enterprise vendor-risk teams often ask specifically about `CVE-2025-55183`, `CVE-2025-55184`, `CVE-2025-67779`, and `CVE-2026-23864` months after disclosure because automated SCA scanners flag older SBOM snapshots. Make their review effortless by attaching three concrete artifacts to your security evidence folder: (1) the lockfile/SBOM extract proving `react-server-dom-*` or your framework version meets or exceeds the January 26, 2026 fixed baseline (`19.0.4`, `19.1.5`, `19.2.4` or later), (2) the production container digest or deployment ID serving live traffic, and (3) a dated confirmation that preview and staging apps were either upgraded or access-restricted.",
      },
      {
        type: "p",
        text: "Wait—what if a team runs React 18 or a Vite client-side SPA with zero Server Components? Document that cleanly too! Show the exact resolved `react` and `react-dom` versions from `package-lock.json` or `pnpm-lock.yaml`, confirm zero `react-server-dom-*` packages exist in the dependency tree, and note that no RSC endpoint is exposed. That saves hours of back-and-forth with compliance reviewers who simply saw 'React' on your marketing tech-stack page.",
      },
      { type: "h3", text: "Spotting RSC DoS vs. ordinary bugs in observability tools" },
      {
        type: "p",
        text: "If your on-call team gets paged for sudden Node.js memory spikes or stalled HTTP workers on an unpatched React 19 app, don't guess blindly inside Grafana. Open your APM traces and container metrics side by side and ask four fast questions that separate `CVE-2026-23864` / `CVE-2025-55184` patterns from an ordinary SQL slow-query incident:",
      },
      {
        type: "ol",
        items: [
          "Did the CPU or V8 heap jump coincide with POST requests targeting RSC or Server Function endpoints (`Next-Action`, `Accept: text/x-component`) rather than a scheduled cron export or database migration?",
          "Did event-loop lag shoot past several seconds while outbound database and microservice connection pools remained quiet? Infinite-loop or cyclic Flight deserialization burns CPU strictly inside Node.js without waiting on Postgres.",
          "Did a single pod die with `OOMKilled` (exit code 137) immediately after receiving a small-to-medium multipart request, rather than climbing slowly over six hours like a classic memory leak?",
          "Did the requests originate from an automated scanner IP range hitting dozens of unrelated routes with identical malformed bodies? Automated exploitation probes rarely bother authenticating or clicking normal UI buttons first.",
        ],
      },
      {
        type: "p",
        text: "Even when the pattern points strongly toward an unpatched RSC DoS attempt, resist the urge to declare 'hacked!' or wipe pod logs immediately. Capture the offending request headers, sample payload size, source IP metadata, and active container image digest into a restricted incident folder. Then roll out the `19.0.4` / `19.1.5` / `19.2.4` (or current framework) patch cleanly, verify memory and event-loop stability under synthetic normal load, and review whether any sensitive Server Functions (`CVE-2025-55183`) sat exposed alongside the DoS bug.",
      },
      {
        type: "p",
        text: "Wait—what if your product uses a third-party component library or auth package that exports its own `'use server'` helper behind the scenes? That happens more often than teams realize! Run a quick search across `node_modules` (or inspect your `.next/server` manifest) for `'use server'` directives inside transitive packages. Even if your own app routes look conservative, a dependency shipping an unvalidated Server Action inherits your server's exact `react-server-dom-*` runtime—making lockfile verification across the whole dependency graph essential.",
      },
      {
        type: "p",
        text: "Finally, watch out for how CDN error caching interacts with DoS bursts. If a single crafted RSC request stalls an origin worker and returns a `502` or `504` response without proper `Cache-Control: no-store` headers on dynamic routes, aggressive edge proxies can briefly serve cached error pages to legitimate users even after the malicious traffic stops. Double-checking dynamic error-caching rules alongside your React patch keeps a momentary spike from turning into a prolonged user-facing outage.",
      },
      { type: "h3", text: "Safe testing without knocking over staging or production" },
      {
        type: "p",
        text: "When QA or security asks 'how do we verify the DoS patch actually works?', remember that you don't need to recreate a full heap-exhaustion attack against live infrastructure to prove remediation. First, prove the exact fixed package version (`19.0.4`, `19.1.5`, `19.2.4` or current framework version) sits inside the built artifact via `npm ls` or your container SBOM. Second, run React's own official unit/regression assumptions in an isolated, ephemeral local test container capped at low memory—not production or shared staging—only if your security team explicitly requires behavioral verification. Keeping verification deterministic and artifact-driven gives you repeatable proof across every release without risking self-inflicted downtime.",
      },
      {
        type: "table",
        caption: "Evidence map for verifying RSC DoS and source-exposure remediation",
        head: ["Verification Question", "Source of Truth", "What Passes", "Common Mistake"],
        rows: [
          ["Are all RSC packages past Jan 26 fixes?", "Resolved lockfile & production container `node_modules`", "`19.0.4+`, `19.1.5+`, `19.2.4+` or current patched framework", "Relying on a December 2025 React2Shell patch ticket"],
          ["Could Server Functions return source text?", "Code review of `'use server'` stringification + compiled chunks", "Strict runtime schema validation (`zod`) & zero inlined secrets", "Assuming TypeScript `string` types enforce runtime types"],
          ["Are preview and staging apps covered?", "Hosting platform deployment list & DNS inventory", "Every reachable preview patched, gated by auth, or retired", "Patching production only while leaving PR previews public"],
        ],
      },
      { type: "h2", text: "Why partial December patches caught teams napping" },
      {
        type: "p",
        text: "Picture a realistic engineering Monday in late January 2026. Back in December, your security lead filed a P1 ticket for React2Shell, followed quickly by a P2 ticket for the December 11 RSC DoS/source-disclosure advisory. The platform team upgraded `next` or `react-server-dom-webpack` to `19.2.2`, closed both Jira epics, and moved on to Q1 feature work.",
      },
      {
        type: "p",
        text: "Six weeks later, January 26 arrives with `CVE-2026-23864`, lifting the fixed baseline to `19.0.4`, `19.1.5`, and `19.2.4`. Because the original React blog URL stayed largely the same (just updated at the top with a January revision banner) and nobody opened a brand-new epic for the *same* CVE family, dashboards relying on December ticket dates falsely stay green.",
      },
      {
        type: "p",
        text: "That is why mature release teams treat *exact installed package versions in live artifacts*—not closed Jira dates—as the source of truth. A ticket closed on December 14 cannot tell you whether your app satisfies a January 26 patch minimum.",
      },
      { type: "h2", text: "A practical RSC patch-verification checklist" },
      {
        type: "p",
        text: "Whether you run Next.js, React Router, or a custom bundler wiring up `react-server-dom-*`, verify remediation cleanly across five concrete steps:",
      },
      {
        type: "ol",
        items: [
          "Enumerate every deployed app using React Server Components—including forgotten preview deployments, staging sandboxes, and customer-dedicated portals that answer public traffic.",
          "Extract the resolved package tree (`npm ls react-server-dom-webpack`, `pnpm why`, or container SBOMs) from the actual production image or deployment build, never solely from `package.json`.",
          "Upgrade through your framework's currently supported security release line—confirming RSC packages are at least `19.0.4`, `19.1.5`, `19.2.4`, or newer framework equivalents covering subsequent 2026 advisories.",
          "Redeploy fresh artifacts everywhere, confirm traffic hits the new deployment ID, and verify core workflows (login, forms, Server Actions, error rates, heap usage) under normal traffic.",
          "Keep any inaccessible or uninspected environment marked `unverified` in your tracking sheet. Never sign off an entire company's fleet based on checking one primary marketing domain.",
        ],
      },
      { type: "h2", text: "What to expect from a website vulnerability report" },
      {
        type: "p",
        text: "External website vulnerability scans are awesome for spotting exposed endpoints, missing security headers, weak CORS policies, or server error leaks. Yet when an exec asks, 'Did the website scanner verify we aren't vulnerable to `CVE-2026-23864`?', read the report's scope table before nodding.",
      },
      {
        type: "p",
        text: "A trustworthy report separates three states cleanly: confirmed vulnerabilities with evidence, checks that ran and passed within tested paths, and checks or CVE families outside the scanner's scope. An external black-box crawler can't inspect your private `pnpm-lock.yaml` inside a Docker container, nor should an ethical scanner blast production workers with cyclic Flight bombs just to verify whether Node.js OOMKills. Combine external runtime checks with SBOM/lockfile verification and official vendor advisories for the full picture.",
      },
      {
        type: "callout",
        text: "Use MyPentest to run supported checks against your authorized website and review actionable findings. Dedicated detection for these specific RSC DoS and source-exposure CVEs is not confirmed by general runtime checks here; pair your scan with deployed dependency verification and the official React advisory before declaring production patched.",
      },
    ],
    related: [
      { label: "Start a scoped website security scan", href: "/mypentest" },
      { label: "React2Shell exposure and patch verification", href: "/blog/react2shell-cve-2025-55182-website-check" },
      { label: "Verify a React or Next.js patch in production", href: "/blog/verify-react-nextjs-security-patch-production" },
      { label: "Official React DoS and source exposure advisory", href: reactFollowup },
      { label: "NVD record: CVE-2025-55183", href: "https://nvd.nist.gov/vuln/detail/CVE-2025-55183" },
      { label: "NVD record: CVE-2025-55184", href: "https://nvd.nist.gov/vuln/detail/CVE-2025-55184" },
      { label: "NVD record: CVE-2026-23864", href: "https://nvd.nist.gov/vuln/detail/CVE-2026-23864" },
      { label: "Vercel React2Shell & RSC security bulletin", href: "https://vercel.com/kb/bulletin/react2shell" },
    ],
  },
  {
    slug: "nextjs-october-2026-security-update-rce",
    title: "Next.js Oct 2026 Security Update: RCE Checks",
    description:
      "Review the October 14 Next.js fixes for Cache Components RCE, CVE-2026-96889 image optimization RCE, and Server Actions DoS with a checklist.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "Next.js October 2026 security update",
      "GHSA-673q-mjm6-r5xr",
      "CVE-2026-96889 Next.js",
      "GHSA-p3m5-59mp-jv5r Server Actions DoS",
      "Next.js 15.5.28 16.4.1",
      "Next.js use cache typed arrays RCE",
    ],
    breachSummary: {
      incident:
        "Next.js October 14, 2026 Out-of-Band Security Update (GHSA-673q-mjm6-r5xr, CVE-2026-96889, GHSA-p3m5-59mp-jv5r)",
      whatHappened:
        "On October 14, 2026, Next.js patched two critical unauthenticated RCE flaws—Cache Components typed-array RCE and librsvg/sharp Image Optimization RCE—alongside a high-severity Server Actions CPU exhaustion DoS across the 15.x and 16.x branches.",
      whyItHappened:
        "Deserialization bugs in App Router Cache Components ('use cache' functions returning multiple typed arrays), a use-after-free in librsvg processing nested XML inclusions in SVGs on glibc Linux, and unbounded Server Action processing created three independent attack paths.",
      affected:
        "Next.js 15.x prior to 15.5.28 and 16.x prior to 16.4.1 (feature prerequisites vary by advisory)",
      dateOrWindow: "Disclosed October 14, 2026",
    },
    body: [
      {
        type: "p",
        text: "On October 14, 2026, Next.js dropped an out-of-band security update bundling two critical remote code execution flaws and one high-severity denial-of-service bug, pointing everyone to `15.5.28` and `16.4.1`. Whenever a single release packs three completely different advisories—spanning `'use cache'` typed arrays, native Linux SVG parsing inside `sharp`, and App Router Server Actions—lazy triage becomes dangerous fast. Saying 'we aren't affected because we turned off image optimization' ignores the other two doors sitting right next to it.",
      },
      {
        type: "p",
        text: "If your inbox still has alerts referencing `GHSA-673q-mjm6-r5xr`, `CVE-2026-96889` (`GHSA-2464-fhr4-w9xw`), or `GHSA-p3m5-59mp-jv5r`, let's sort out what each bug actually requires, why one of them ships zero safe workarounds, and how to build an environment inventory that proves your upgrade reached live traffic.",
      },
      { type: "h2", text: "Three advisories, three totally different attack surfaces" },
      {
        type: "p",
        text: "Most developers remember December 2025's React2Shell panic, and it's tempting to lump every later Next.js advisory into the same mental drawer. Don't. The October 14, 2026 patches address completely separate mechanisms from React2Shell—one lives in Next.js's Cache Components serialization layer, one lives inside an underlying C library (`librsvg`) bundled via `sharp`, and one targets CPU handling in Server Actions.",
      },
      {
        type: "table",
        caption: "Summary of the October 14, 2026 Next.js security advisories",
        head: ["Advisory / CVE", "Severity", "Affected Configuration", "Root Mechanism", "Workaround vs. Patch"],
        rows: [
          ["GHSA-673q-mjm6-r5xr", "Critical (CVSS 9.5)", "Next.js 16 App Router with Cache Components (`use cache`)", "Unsafe deserialization when cached functions return multiple typed arrays", "No known workaround; upgrade to 16.4.1+ even without matching functions"],
          ["CVE-2026-96889 / GHSA-2464-fhr4-w9xw", "Critical (CVSS 9.5)", "Next.js Image Optimization API on glibc-based Linux", "Use-after-free in `librsvg` parsing nested XML inclusions (XInclude) with duplicate entities", "Workaround: `sharp >= 0.35.5`; patched Next.js pulls fixed dependency (15.5.28 / 16.4.1)"],
          ["GHSA-p3m5-59mp-jv5r", "High", "App Router apps with at least one Server Action", "Excessive CPU consumption on crafted Server Action requests", "Pages Router & apps with zero Server Actions excluded; upgrade to 15.5.28 / 16.4.1"],
        ],
      },
      { type: "h3", text: "1. GHSA-673q-mjm6-r5xr: Cache Components and typed-array RCE" },
      {
        type: "p",
        text: "First up is `GHSA-673q-mjm6-r5xr`, carrying a CVSS 9.5 critical rating. It affects Next.js 16 App Router deployments using Cache Components (`use cache`), specifically around functions returning multiple typed arrays (like `Uint8Array` or `Int32Array` buffers). When deserializing cached payload structures, flaws in how Next.js reconstructed those values allowed an unauthenticated attacker to achieve remote code execution.",
      },
      {
        type: "p",
        text: "Wait—before you grep your repo for `new Uint8Array` and close the ticket early, read the vendor's explicit warning: Next.js states there is **no known workaround** and advises upgrading even if your application code doesn't deliberately write `use cache` functions returning multiple typed arrays. Why? Because third-party packages, framework helpers, or future feature merges can introduce Cache Components patterns without an obvious flag in your root directory, and upgrading to `16.4.1` removes the underlying flaw completely.",
      },
      { type: "p", text: "What actually happens under the hood when a cached function returns typed arrays? Next.js's Cache Components model has to serialize React trees and returned values into cache entries and hydrate them back across requests—handling binary buffers like `Uint8Array`, `Int16Array`, or `Float64Array` alongside component metadata. When multiple typed arrays appear in a return structure, improper deserialization validation opens a code-execution path inside the Next.js server runtime. Because attackers love targeting framework-level deserialization primitives that work uniformly across default setups, leaving Next.js 16 on `16.4.0` or earlier invites automated exploitation probes." },
      { type: "h3", text: "2. CVE-2026-96889: When a harmless SVG triggers C-level memory corruption" },
      {
        type: "p",
        text: "The second critical issue—`CVE-2026-96889` (also tracked under `GHSA-2464-fhr4-w9xw`)—is a classic example of transitive native-dependency risk in modern JavaScript. You wrote TypeScript, deployed a clean Node.js web app, and yet your server is suddenly exposed to a memory use-after-free vulnerability inside a native C/Rust graphics library: `librsvg`.",
      },
      {
        type: "p",
        text: "According to NVD's record for `CVE-2026-96889`, `librsvg` mishandles SVG documents containing nested XML inclusions (`XInclude`) paired with duplicate entity declarations, freeing an XML entity that remains actively referenced. On glibc-based Linux containers—which covers the vast majority of Docker, Kubernetes, ECS, and cloud PaaS deployments—passing a malicious SVG through Next.js's Image Optimization pipeline (`/_next/image` powered by `sharp`) can escalate from memory corruption into unauthenticated remote code execution.",
      },
      {
        type: "p",
        text: "Notice two operational catches here. First, Next.js notes `sharp` `0.35.5` or later as an immediate workaround while patched Next.js releases (`15.5.28` and `16.4.1`) pull in the fixed upstream dependency automatically. Second, `sharp` compiles or installs platform-specific native binaries (`@img/sharp-linux-x64`, `libvips`, etc.). If your Docker build caches `node_modules` aggressively or pins `sharp` via npm `overrides` / Yarn `resolutions`, bumping `next` alone without verifying the resolved `sharp` version inside the final container can silently leave the vulnerable native library behind!",
      },
      {
        type: "p",
        text: "There is also a subtle configuration trap around SVGs in Next.js. Many engineers assume `dangerouslyAllowSVG: false` (the default) means `librsvg` can never touch an input. Wait—how does Next.js know whether a remote or uploaded image is an SVG versus a PNG? When `/_next/image` fetches an upstream asset or processes files through `sharp`, content-type inspection and image decoding paths depend heavily on your `images.remotePatterns`, `images.localPatterns`, and `sharp` pipeline. Relying on a config flag instead of patching `sharp >= 0.35.5` and `next` leaves you one unexpected upstream asset or permissive `remotePatterns` wildcard (`hostname: '**'`) away from disaster.",
      },
      { type: "h3", text: "3. GHSA-p3m5-59mp-jv5r: Server Actions CPU exhaustion" },
      {
        type: "p",
        text: "Third on the bill is `GHSA-p3m5-59mp-jv5r`, a high-severity denial-of-service vulnerability hitting App Router apps that expose at least one Server Action. Crafted requests can force excessive CPU consumption inside Node.js, starving legitimate requests and pushing autoscalers into expensive overdrive. Pages Router apps and App Router builds with zero Server Actions are excluded from this specific DoS advisory—though again, they still need `15.5.28` or `16.4.1` if image optimization (`CVE-2026-96889`) applies.",
      },
      {
        type: "p",
        text: "Think about how sneaky a CPU-exhaustion bug is in serverless or autoscaling architectures. On a traditional fixed VM, the site simply slows down or drops health checks. On Kubernetes HPA or usage-billed serverless functions, a malicious actor hammering a Server Action endpoint doesn't just degrade latency for real users—it spins up dozens of extra replicas or burns compute credits while your alert channel debates whether marketing launched an unannounced campaign.",
      },
      { type: "h2", text: "Build a configuration inventory before calling your app safe" },
      {
        type: "p",
        text: "Saying 'we run Next.js' during an incident call is about as specific as saying 'we drive a vehicle' when someone asks whether your brakes are on a recall list. To evaluate the October 14 update accurately, build a clean deployment matrix with one row per reachable environment—including staging, older preview branches, and regional replicas.",
      },
      {
        type: "ul",
        items: [
          "Exact Next.js version resolved in the running build (`next/package.json`), not just the semver caret in source control.",
          "Resolved `sharp` and native `@img/*` package versions inside the built container or serverless bundle—confirming whether `sharp >= 0.35.5` actually landed on glibc Linux.",
          "Hosting OS & libc flavor (glibc Linux vs. Alpine musl vs. managed edge runtime) plus whether Image Optimization (`images.unoptimized: false` or custom loader) is active.",
          "Router and feature flags: App Router vs. Pages Router, whether `cacheComponents` / `'use cache'` is enabled in `next.config.*`, and whether any `'use server'` Server Actions exist anywhere in app code or UI libraries.",
          "Deployment identifier, canonical domain, alternate hostnames, and an explicit named engineer owning verification.",
        ],
      },
      {
        type: "p",
        text: "Look how cleanly this prevents false exclusions. Imagine a team whose primary storefront uses a custom Cloudflare image loader (`images: { unoptimized: true }`), so they assume `CVE-2026-96889` doesn't touch them—only to forget that `docs.company.com` or `careers.company.com` still uses default `/_next/image` on a glibc Linux pod with `sharp@0.34.x`. One row per reachable deployment exposes that mismatch in thirty seconds.",
      },
      { type: "h3", text: "Checking Docker layers and lockfile overrides for sharp" },
      {
        type: "p",
        text: "Because `CVE-2026-96889` lives inside `sharp`'s native `librsvg` dependency, verifying `next` alone isn't enough if someone pinned `sharp` manually two years ago to fix an old Mac M1 build glitch. Before pushing your release PR, run three quick checks:",
      },
      {
        type: "ol",
        items: [
          "Search `package.json`, `overrides`, `resolutions`, and `pnpm.overrides` across the entire repo for explicit `sharp` pins below `0.35.5`.",
          "Inspect the resolved version inside your built container (`docker run --rm your-image node -e \"console.log(require('sharp/package.json').version)\"`) so you know what `librsvg` binary actually ships to production.",
          "Check `next.config.ts` or `next.config.mjs` for overly broad `images.remotePatterns` (`hostname: '**'`) and tighten them to your own trusted asset domains—reducing SSRF, bandwidth abuse, and image-parser attack surface at the same time.",
        ],
      },
      { type: "h3", text: "A multi-app audit walkthrough: catching the hidden straggler" },
      {
        type: "p",
        text: "Let's walk through a realistic hypothetical audit across a mid-sized SaaS company running four Next.js properties on October 15, 2026—because real life is never one tidy single-repo app.",
      },
      {
        type: "p",
        text: "First is `app.acme-example.com`: Next.js `16.4.0` on Kubernetes glibc Linux pods, App Router with `cacheComponents: true` (`'use cache'`), and Server Actions handling workspace settings. Here, `GHSA-673q-mjm6-r5xr`, `CVE-2026-96889`, and `GHSA-p3m5-59mp-jv5r` all apply, so the team bumps `next` to `16.4.1`, confirms `sharp` resolves to `0.35.5+`, rebuilds cleanly without Docker layer caching, and rolls pods across both US and EU clusters.",
      },
      {
        type: "p",
        text: "Second is `www.acme-example.com`: Next.js `15.5.25` Pages Router marketing site hosted on Alpine (`musl`) Linux containers using an external Cloudinary loader (`loader: 'custom'`). Because it uses Pages Router without Server Actions or `use cache`, `GHSA-673q-mjm6-r5xr` and `GHSA-p3m5-59mp-jv5r` don't apply—and Alpine `musl` isn't glibc Linux—yet the platform lead still bumps it to `15.5.28` during the same maintenance window so scanners don't flag an outdated minor version six weeks later.",
      },
      {
        type: "p",
        text: "Third is `help.acme-example.com`: a forgotten docs portal sitting in a separate Git repo running Next.js `15.3.1` on an Ubuntu glibc VM with default `/_next/image` optimization enabled and `sharp@0.33.5`. Nobody on the core product team even remembered owning it until the deployment matrix forced every DNS CNAME onto the spreadsheet! Without that inventory step, `help.acme-example.com` would have kept a critical `CVE-2026-96889` image-optimization exposure sitting wide open on port 443.",
      },
      {
        type: "p",
        text: "Fourth is `demo-q2.acme-preview.app`: an old sales-engineer preview branch still answering public requests on `16.2.0` with stale staging API keys. Instead of wasting engineering hours upgrading an obsolete demo, the team deletes the preview deployment outright and rotates its demo credentials. Four properties, four distinct answers—and zero hand-waving.",
      },
      { type: "h2", text: "Edge cases with static exports, custom servers, and Alpine containers" },
      {
        type: "p",
        text: "Engineers love asking edge-case questions during emergency patching, so let's settle the three most common ones around the October 14, 2026 Next.js release:",
      },
      {
        type: "ul",
        items: [
          "Static exports (`output: 'export'`): If you build pure static HTML/CSS/JS files served straight from S3, Cloudflare Pages, or Nginx with zero running Node.js server, neither `use cache`, server-side `/_next/image` optimization, nor Server Actions execute at runtime. Just confirm no fallback preview server is running `next start` beside the static bucket.",
          "Alpine Linux (`node:22-alpine` with `musl` libc): While `CVE-2026-96889` specifically highlights glibc-based Linux for the `librsvg` RCE condition, don't assume Alpine gives you permanent immunity from image-parser bugs or from `GHSA-673q-mjm6-r5xr` / `GHSA-p3m5-59mp-jv5r`. Upgrading to `15.5.28` or `16.4.1` keeps every container uniform and avoids brittle OS-exception arguments with auditors.",
          "Custom Node servers (`server.js`) and standalone builds (`.next/standalone`): When you copy `.next/standalone` into a minimal runner stage in your Dockerfile, verify `package.json` versions *inside* `.next/standalone/node_modules/next` and `.next/standalone/node_modules/sharp`. Multi-stage Dockerfiles with clever `COPY --from=deps` caching are notorious for shipping yesterday's `sharp` binary inside today's image tag.",
        ],
      },
      { type: "h2", text: "How to apply the 15.5.28 / 16.4.1 update and prove it shipped" },
      {
        type: "p",
        text: "Upgrading Next.js cleanly isn't rocket science, yet rushed emergency bumps still go wrong in remarkably predictable ways: cached Docker layers, monorepo lockfile drift, or stale serverless aliases. Follow a disciplined sequence so you only have to deploy once:",
      },
      {
        type: "ol",
        items: [
          "Read the official October 14, 2026 Next.js security update and pick the right target release for your branch (`15.5.28` or newer on Next.js 15, `16.4.1` or newer on Next.js 16—or plan a branch upgrade if you're stuck on an EOL major line).",
          "Update `next` (and check whether `sharp` needs lockfile refreshing with `npm ls sharp` or `pnpm why sharp` to verify `>= 0.35.5`). Commit the updated lockfile rather than letting CI resolve unpinned versions on the fly.",
          "Build a clean production artifact without stale layer caches around `node_modules` or `.next`. Record the resulting image digest or hosting deployment ID.",
          "Exercise the exact features touched by these fixes in staging before production cutover: `/_next/image` rendering with PNG/WebP/SVG assets, cached App Router pages (`use cache`), sign-in flows, and Server Action mutations.",
          "Roll the verified artifact out to every reachable environment—production, staging, and any lingering public previews—and verify old replicas have drained completely.",
          "Watch Node.js CPU utilization, 5xx spikes, and image-route latency post-release, and attach the resolved dependency proof plus smoke-test notes to your security ticket.",
        ],
      },
      {
        type: "quote",
        text: "Upgrading next in package.json updates Git; rebuilding without stale dependency caches and verifying live traffic updates production.",
        attribution: "BugSnaps release-verification checklist note",
      },
      { type: "h2", text: "Why a clean general scan isn't a CVE clearance certificate" },
      {
        type: "p",
        text: "It's tempting to point a website vulnerability scanner at your domain after a patch, see zero critical alerts, and paste a screenshot into Slack declaring 'All October Next.js RCEs cleared!' Resist that urge. No general external scanner establishes that a web app is free of every vulnerability or checks every internal framework advisory automatically.",
      },
      {
        type: "p",
        text: "Think about what each verification layer actually sees. Dependency inspection (`pnpm why next`, container SBOMs) proves whether `next@16.4.1` and `sharp@0.35.5+` sit inside the deployed image. Configuration review proves whether `use cache`, `/_next/image`, or Server Actions are active. Runtime DAST scanning checks observable HTTP behavior—such as exposed paths, misconfigured headers, redirects, or supported injection issues—across reachable routes.",
      },
      {
        type: "p",
        text: "Also keep patch verification strictly separate from compromise investigation. If you suspect an unpatched Linux container running vulnerable Image Optimization or `use cache` sat exposed and showed odd CPU spikes, strange `/_next/image` traffic, or unexpected outbound shells before October 14, preserve logs and container telemetry before overwriting everything. Deploying `16.4.1` secures the build moving forward; it doesn't rewrite last week's bash history or rotate exposed cloud secrets.",
      },
      { type: "h3", text: "Building a repeatable Next.js advisory playbook" },
      {
        type: "p",
        text: "Notice a pattern across 2025 and 2026? React Server Components, `next/og`, Windows path handling, rewrites, and Image Optimization have all delivered high-urgency out-of-band updates within twelve months. Treating every advisory as a bespoke fire drill burns out platform engineers fast. Instead, bake three tiny habits into your normal deployment pipeline: generate a fresh CycloneDX/SPDX SBOM on every production image build, tag every reachable preview/staging URL with an explicit owner and expiration TTL, and keep a clean smoke-test suite covering `/_next/image`, Server Actions, and dynamic routes so emergency security bumps deploy in fifteen minutes instead of two days of nervous manual clicking.",
      },
      { type: "h3", text: "Post-upgrade regression checks worth automating" },
      {
        type: "p",
        text: "Nobody wants to push an emergency security patch at 4 p.m. only to break product thumbnails or break a checkout button at 4:07 p.m. Because the October 14, 2026 update touches caching (`use cache`), image rendering (`sharp` / `librsvg`), and Server Actions simultaneously, wire five lightweight sanity checks into your staging verification script before promoting production:",
      },
      {
        type: "ol",
        items: [
          "Fetch a representative set of `/_next/image?url=...&w=640&q=75` endpoints across JPEG, PNG, WebP, and any legitimately allowed SVG assets to confirm `200 OK` status codes, expected `Content-Type` headers, and normal response latency.",
          "Load App Router routes using `use cache` twice in a row—first on a cold cache and second on a warm cache—verifying dynamic props, typed payloads, and cache-tag revalidation (`revalidateTag`) behave identically after upgrading.",
          "Submit a representative Server Action mutation both signed in and signed out, confirming valid submissions succeed cleanly while unauthorized callers receive a proper authorization denial instead of a `500` stack trace.",
          "Compare container memory RSS and CPU curves during a 10-minute canary rollout against the previous day's baseline so you spot any native `sharp` binary mismatch or worker warning early.",
          "Check response headers and build metadata (`__NEXT_DATA__` or internal healthcheck commit SHA) on every regional edge or Kubernetes pod to prove zero stale replicas stayed behind on `15.5.27` or `16.4.0`.",
        ],
      },
      {
        type: "h3",
        text: "What if you are still on Next.js 13 or 14?",
      },
      {
        type: "p",
        text: "Here is the uncomfortable conversation nobody enjoys having during a Friday incident review: what if your team is still running Next.js `14.x` or `13.x` because a major upgrade stalled six months ago? First, check the exact advisory scope carefully (`GHSA-673q-mjm6-r5xr` specifically targets Next.js 16 Cache Components, whereas `CVE-2026-96889` sits inside upstream `librsvg` / `sharp` if your older Next.js build runs image optimization on glibc Linux!). Even when an older branch isn't explicitly listed in a Next.js 15/16 release note, running an end-of-life framework version with unpatched transitive image libraries—like pinning `sharp` below `0.35.5`—leaves you exposed to upstream native bugs.",
      },
      {
        type: "p",
        text: "If an immediate major Next.js upgrade can't land this week, apply every documented upstream mitigation you can (`sharp >= 0.35.5`, strict `images.remotePatterns` allowlists or custom image CDN loaders, and disabling unnecessary Server Actions), and schedule the major framework migration as funded engineering work rather than an eternal backlog item. Security debt compounds just like credit card interest—and waiting for the next critical CVE is the most expensive time to pay it off.",
      },
      { type: "h3", text: "Handling WAF rules, incident evidence, and secret rotation" },
      {
        type: "p",
        text: "Could a web application firewall catch `CVE-2026-96889` or `GHSA-673q-mjm6-r5xr` at the edge while you schedule an upgrade? WAF rules can help block blatantly malformed SVG requests or unusually huge Server Action payloads (`GHSA-p3m5-59mp-jv5r`), yet relying on edge regexes for binary typed-array deserialization (`GHSA-673q-mjm6-r5xr`) or nested XML entity memory corruption (`librsvg`) is brittle at best. Remember Next.js's own guidance: `GHSA-673q-mjm6-r5xr` has zero known workarounds outside upgrading.",
      },
      {
        type: "p",
        text: "And if monitoring reveals suspicious `/_next/image` crashes, unexpected `child_process` spawns, or strange outbound TCP calls from a container that ran vulnerable `15.5.27` or `16.4.0` prior to patching, follow standard RCE containment: snapshot container logs and telemetry, replace the workload from a clean `15.5.28` / `16.4.1` build, and rotate all environment secrets reachable by that Node.js process from a clean session. Checking off the upgrade ticket feels great—knowing your secrets and running replicas are genuinely clean lets you actually sleep through the weekend.",
      },
      { type: "h3", text: "Quick checklist for closing the October 14 Next.js update cleanly" },
      {
        type: "p",
        text: "Before you close out the October 14 security epic in Jira or Linear, walk through one final sanity pass across every service owner so nothing slips through the cracks:",
      },
      {
        type: "ol",
        items: [
          "Confirm every live Next.js service (marketing, main SaaS app, docs portals, admin dashboards, and public previews) is mapped to a named owner and an explicit `15.5.28+` or `16.4.1+` build identifier.",
          "Attach proof from inside the deployed container or serverless artifact (`next/package.json` and `sharp/package.json` >= `0.35.5` on glibc Linux) rather than just linking to a merged GitHub PR.",
          "Verify `images.remotePatterns` and `dangerouslyAllowSVG` settings in `next.config.*` reflect only trusted domains you actually need to optimize.",
          "Archive or delete stale preview deployments left over from older feature branches so an unpatched Q2 staging link never lingers on public DNS.",
          "Record any temporary exclusions (such as `output: 'export'` static sites) with commit references so the next quarterly security review doesn't repeat the same investigation from scratch.",
        ],
      },
      {
        type: "p",
        text: "Notice how boring and calm that final sign-off looks? Good security operations are supposed to feel a little boring once your inventory and verification pipelines work properly—saving the adrenaline for genuine emergencies rather than preventable version drift.",
      },
      {
        type: "callout",
        text: "Run a MyPentest scan on your authorized website to review supported security checks and prioritize findings. Dedicated detection of these October 2026 Next.js advisories is not confirmed by general runtime checks here; verify GHSA-673q-mjm6-r5xr, CVE-2026-96889, and GHSA-p3m5-59mp-jv5r through deployed package evidence, configuration review, and the official Next.js advisory.",
      },
    ],
    related: [
      { label: "Run supported checks on your website", href: "/mypentest" },
      { label: "Official Next.js October 14, 2026 security update", href: nextOctober },
      { label: "Advisory: GHSA-673q-mjm6-r5xr (Cache Components RCE)", href: "https://github.com/vercel/next.js/security/advisories/GHSA-673q-mjm6-r5xr" },
      { label: "NVD record: CVE-2026-96889 (librsvg / Image Optimization RCE)", href: "https://nvd.nist.gov/vuln/detail/CVE-2026-96889" },
      { label: "React2Shell: understand the separate RSC RCE advisory", href: "/blog/react2shell-cve-2025-55182-website-check" },
      { label: "Verify a React or Next.js security patch in production", href: "/blog/verify-react-nextjs-security-patch-production" },
    ],
  },
];
