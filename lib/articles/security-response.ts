import type { Post } from "@/lib/blog";

export const securityResponsePosts: Post[] = [
  {
    slug: "website-vulnerability-scan-clean-report-cve-coverage",
    title: "Clean Website Vulnerability Scan vs New CVE Risk",
    description: "Learn what a clean website vulnerability scan proves, why zero findings miss new framework CVEs, and how to combine DAST with inventory evidence.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "website vulnerability scan",
      "clean vulnerability scan report",
      "CVE scan coverage limits",
      "DAST false negative risk",
      "verify CVE exposure",
      "authorized web security scan",
    ],
    breachSummary: {
      incident: "False-negative CVE exposure behind clean perimeter scans",
      whatHappened:
        "Engineering teams frequently treat a zero-finding DAST scan as evidence that production web apps are safe from newly disclosed framework or server-side CVEs, leaving unauthenticated-by-scanner routes or vulnerable packages exposed.",
      whyItHappened:
        "External web scanners only evaluate implemented checks along reachable HTTP paths under their active session context; they cannot automatically infer installed lockfile versions, hidden API routes, or brand-new deserialization bugs lacking a probe.",
      affected: "Web applications, APIs, and SSR/RSC services relying solely on perimeter scan summaries for CVE triage",
      dateOrWindow: "Ongoing operational blind spot after major CVE disclosures (2021–2026)",
    },
    body: [
      {
        type: "p",
        text: "A clean website vulnerability scan feels wonderful right up until someone drops a fresh CVE link in the engineering channel at 4:45 p.m. on a Friday. Suddenly that crisp green PDF from Tuesday morning looks less like armor and more like a receipt for an oil change when your timing belt is about to snap.",
      },
      {
        type: "p",
        text: "I have watched this exact scene play out more times than I care to admit. A new critical flaw lands in a framework everyone uses, leadership asks whether production is exposed, and somebody pastes a screenshot showing zero criticals and zero highs from last week's automated web scan. Everybody exhales. Nobody checks `package-lock.json`. Two weeks later an incident responder finds an unpatched server runtime sitting behind a route the crawler never even knew existed.",
      },
      {
        type: "p",
        text: "None of that means dynamic web scanning is broken or pointless. A clean report simply answers a much narrower question than most busy stakeholders assume. It tells you that the specific checks implemented by that scanner, running at that timestamp, against the URLs and credentials it could reach, did not trigger a finding. That is genuinely useful operational telemetry. What it is not—and can never be—is a signed affidavit proving a newly published CVE is absent from your build.",
      },
      {
        type: "h2",
        text: "The anatomy of a Friday afternoon false reassurance",
      },
      {
        type: "p",
        text: "Picture a hypothetical mid-sized SaaS team we will call Northstar Billing. They run a Next.js storefront on `app.northstar.example`, an internal admin portal on a separate subdomain, and a handful of Node microservices tucked behind an API gateway. Every Monday morning their compliance workflow kicks off an unauthenticated website vulnerability scan pointed at `https://app.northstar.example`.",
      },
      {
        type: "p",
        text: "Most Mondays, the report comes back clean except for a mild grumble about a missing `Permissions-Policy` header. Over six months, people stop reading past the summary banner. Zero highs, zero mediums, ship the sprint. Then a deserialization bug drops in a server rendering package—say, something structurally similar to React2Shell (`CVE-2025-55182`)—and the security lead asks whether Northstar needs an emergency deploy.",
      },
      {
        type: "p",
        text: "Here is where things go sideways. Someone runs an ad-hoc scan against the marketing homepage, waits twelve minutes, sees zero critical findings, and closes the Jira ticket as 'verified unaffected.' Meanwhile, the real App Router checkout service lives under `/billing/session` behind an OAuth redirect, runs an unpatched `react-server-dom-webpack` minor release, and processes POST payloads the unauthenticated crawler never reached.",
      },
      {
        type: "callout",
        text: "A clean DAST report measures what the scanner tested and observed from outside. It never inspects your lockfile, your container image digest, or the routes sitting behind a login wall you forgot to supply.",
      },
      {
        type: "h2",
        text: "Why zero findings and zero risk are different animals",
      },
      {
        type: "p",
        text: "Security tooling breaks down into different vantage points, and confusing one vantage point for another causes most post-disclosure blind spots. According to NIST SP 800-115, technical testing relies on combining target identification, review techniques, vulnerability scanning, and targeted validation rather than crowning one automated pass as final truth. Verizon's 2026 Data Breach Investigations Report puts vulnerability exploitation at 31% of initial access vectors in its dataset—up from 20% the prior year—which means attackers are not politely waiting for your weekly crawler to catch up.",
      },
      {
        type: "h3",
        text: "Check implementation lag after a CVE drops",
      },
      {
        type: "p",
        text: "When a vendor publishes an advisory on Tuesday afternoon, how fast does a dynamic scanner gain a reliable, non-destructive probe for that exact flaw? Sometimes a heuristic signature ships within a day or two. Often it takes longer, especially if safely detecting the bug without crashing customer servers requires nuanced protocol framing. Running an older check catalog against a brand-new vulnerability is like testing for carbon monoxide with a smoke detector and celebrating the silence.",
      },
      {
        type: "h3",
        text: "Scope boundaries, hostnames, and forgotten subdomains",
      },
      {
        type: "p",
        text: "You point a scanner at `https://example.com` and it dutifully crawls HTML anchors on `example.com`. Does it inspect `api.example.com`? Probably not unless you added it to scope. What about `staging-checkout.example.com`, a legacy PHP microsite mounted at `/partners`, or that preview deployment someone shared in a sales deck four months ago? If the vulnerable code lives on a sibling origin or unlinked path, your clean scan of the primary domain is telling the honest truth about the wrong box.",
      },
      {
        type: "h3",
        text: "Authentication walls and stateful workflows",
      },
      {
        type: "p",
        text: "Modern web applications lock 80% of their interesting behavior behind session cookies, bearer tokens, or multi-step CSRF protections. Without valid test credentials—and often without explicit seeding of realistic form inputs—an automated spider stops at the login page. It inspects your sign-in screen headers, finds TLS 1.3 in order, notes `HttpOnly` on a cookie, and marks the whole run green. Everything interesting inside the tenant dashboard stayed dark.",
      },
      {
        type: "h3",
        text: "WAF interference masking real origin behavior",
      },
      {
        type: "p",
        text: "Edge firewalls complicate interpretation even further. Suppose your CDN or WAF catches a generic scanner User-Agent or blocks a suspicious probe payload with HTTP `403 Forbidden`. From the scanner's seat, the exploit probe did not succeed, so no finding gets recorded. Yet the vulnerable origin server behind that edge proxy still carries the unpatched dependency, and a clever attacker bypassing the rule pattern or hitting an origin IP directly walks right through.",
      },
      {
        type: "table",
        caption: "What a clean DAST scan actually establishes versus what remains unproven",
        head: ["Question from leadership", "Can a clean external scan prove it?", "Why or why not", "What evidence closes the gap"],
        rows: [
          [
            "Are security headers set on public pages?",
            "Yes, for crawled routes",
            "HTTP response headers are directly observable during requests",
            "Scan output showing HSTS, CSP, and cookie flags on target URLs",
          ],
          [
            "Is a newly disclosed RCE CVE absent?",
            "No, unless explicitly covered",
            "Scanner may lack a probe for the new CVE or miss the vulnerable endpoint",
            "Vendor advisory version check plus deployed build lockfile audit",
          ],
          [
            "Are authenticated API endpoints patched?",
            "Only if credentials and routes were tested",
            "Unauthenticated runs stop at sign-in forms and redirects",
            "Authenticated assessment logs plus API route inventory",
          ],
          [
            "Are preview or legacy deploys clean?",
            "No, outside scanned hostnames",
            "Separate URLs and older containers do not share the main domain deploy",
            "Hosting platform deployment inventory and retirement records",
          ],
          [
            "Is the underlying dependency safe?",
            "Rarely from HTTP alone",
            "Many server libraries emit zero version banners in HTTP responses",
            "SCA output or SBOM from the exact production artifact",
          ],
        ],
      },
      {
        type: "h2",
        text: "Reading the four buckets in any serious scan report",
      },
      {
        type: "p",
        text: "Most teams treat vulnerability reports as binary pass-fail ledgers: either there is a list of bugs or there isn't. That habit hides half the information on the page. When you open an assessment report—whether from an internal tool, OWASP ZAP, or MyPentest—separate every line item into four distinct buckets before drawing conclusions.",
      },
      {
        type: "ul",
        items: [
          "Confirmed or observed findings give you concrete request-response evidence, an affected URL or parameter, and enough context to reproduce the flaw. Even low-severity observations matter here because a leaked version header or source map hints at components you need to inventory.",
          "Passed checks mean a specific, named test ran to completion against a reachable surface and did not observe the target weakness. Attach the exact route, timestamp, and account context to that pass rather than stretching it across the whole company.",
          "Unchecked or skipped checks are warning lights, not passes. If a module timed out, hit rate limits, lacked valid credentials, or ran into an unsupported protocol flow, treat that gap as an open question that needs manual follow-up.",
          "Coverage boundaries tell you which hostnames, HTTP methods, content types, and user roles the run actually touched. Reading the coverage summary takes ninety seconds and prevents ninety percent of bad security sign-offs.",
        ],
      },
      {
        type: "p",
        text: "Notice how different 'passed' and 'unchecked' feel once you stop lumping them together. A report with forty passed checks and zero findings sounds reassuring until you notice three hundred API endpoints listed under skipped or unreached scope, or a note explaining that multipart Server Action requests were outside the crawl profile.",
      },
      {
        type: "h2",
        text: "The three-piece evidence test for any newly announced CVE",
      },
      {
        type: "p",
        text: "Whenever a fresh advisory hits the headlines, stop asking whether a scanner likes your homepage and start collecting three independent pieces of proof. I keep this rule taped above my desk because it works equally well for React, Next.js, Java logging libraries, Nginx, or Python web frameworks.",
      },
      {
        type: "ol",
        items: [
          "Prove advisory applicability first. Read the primary vendor bulletin, not just a social media thread summarizing it. Write down the exact CVE identifier, affected package names, vulnerable semver ranges, and runtime conditions. Some bugs only fire when a specific feature like App Router Server Functions, JNDI lookups, or `mod_cgi` is enabled.",
          "Prove what is actually running in deployment. Check the resolved lockfile, SBOM, or container image layers for the artifact currently serving traffic—not what sits on `main` right now, and certainly not what runs on a developer's laptop. Include canary environments, worker queues, and leftover preview links.",
          "Prove what your dynamic assessment actually tested. Look at the scanner's check manifest, target hostnames, and execution timestamp. If the assessment ran before the CVE existed, or never documented an applicable check for that CVE's protocol, record the scan result as unresolved for that advisory.",
        ],
      },
      {
        type: "p",
        text: "Let's test this three-piece model on a concrete example. Suppose your public DAST scan returned clean at 09:00 UTC, and at 14:00 UTC your dependency scanner flags `next@15.2.3` in a production container image against an advisory requiring `15.2.6` or newer. Which piece of evidence wins? The inventory wins, every single time. A clean HTTP probe from five hours earlier cannot magically upgrade a package inside a running Docker container.",
      },
      {
        type: "p",
        text: "Now flip the scenario. Your dependency inventory shows `react@19.2.1` and `next@15.5.7` across every container digest in production, verified by `npm ls` in CI and matched to active platform deployment IDs. Meanwhile, an external banner-matching tool still raises a speculative warning because it saw a generic `X-Powered-By: Next.js` header and guessed an older version range. Here, verified artifact evidence plus advisory applicability beats noisy banner guessing—though you should still verify why stale headers or old previews might exist.",
      },
      {
        type: "h2",
        text: "A practical forensic check on your own artifact before believing any scan",
      },
      {
        type: "p",
        text: "You do not need expensive enterprise shelfware to inspect what you actually shipped. For Node and JavaScript web apps, three shell commands on your CI build output or container image reveal far more about CVE exposure than staring at a clean homepage curl.",
      },
      {
        type: "p",
        text: "First, inspect the resolved tree rather than trusting top-level caret ranges in `package.json`. Running `npm ls next react react-dom react-server-dom-webpack`—or `pnpm why` and `yarn why` in monorepos—shows every nested copy hoisted or duplicated inside `node_modules`. Second, verify what landed inside the container layer or serverless bundle using `docker run --rm --entrypoint cat <image-digest> /app/package-lock.json` or inspecting the build manifest emitted during `next build`. Third, compare that digest against the deployment ID currently receiving DNS traffic on your hosting platform.",
      },
      {
        type: "p",
        text: "Wait until you do this the first time on a busy monorepo. Almost every engineer finds at least one surprise: a workspace still pinned to an older minor version, a docs site nobody touched in eight months sitting on a forgotten subdomain, or a build cache restoring a stale transitive dependency.",
      },
      {
        type: "h2",
        text: "Advisory numbers, duplicate CVEs, and the React2Shell confusion",
      },
      {
        type: "p",
        text: "Even checking an advisory gets messy when multiple CVE identifiers chase the same root cause. Take React2Shell from December 2025. React tracked the upstream unsafe deserialization bug in the Flight protocol as `CVE-2025-55182` across `react-server-dom-webpack`, `react-server-dom-turbopack`, and `react-server-dom-parcel` versions `19.0.0` through `19.2.0`. Next.js initially published `CVE-2025-66478` for downstream App Router applications, and NVD later marked `CVE-2025-66478` as a duplicate because the upstream defect lived in React itself.",
      },
      {
        type: "p",
        text: "Now imagine what happened inside security teams running scanners that indexed only one CVE string or matched only a downstream header. A team scanning for `CVE-2025-66478` after NVD flagged it as rejected/duplicate could misread a database lookup error or an empty search filter as 'all clear.' Another team running React `19.x` inside a custom bundler or React Router RSC preview assumed they were untouched because their tech stack was not Next.js.",
      },
      {
        type: "p",
        text: "This is why reading the upstream vendor bulletin matters more than trusting a dashboard badge. Write down both the upstream library CVE and any framework-specific tracking bulletin. Check whether CISA added the flaw to its Known Exploited Vulnerabilities catalog—which it rapidly did for `CVE-2025-55182`—because active exploitation changes your remediation clock from next sprint to right now.",
      },
      {
        type: "h2",
        text: "Why single-page apps, GraphQL, and multi-tenant APIs fool standard crawlers",
      },
      {
        type: "p",
        text: "Classic HTML link spiders were born in an era when clicking an `<a>` tag fetched a fresh server-rendered document. Modern applications look nothing like that. A React or Next.js frontend boots a JavaScript bundle, calls `/api/graphql` or Server Function endpoints using `POST` requests with custom headers (`Next-Action`, `RSC: 1`, `Content-Type: text/plain;charset=UTF-8`), and hides administrative mutations inside client state that only mounts when `user.role === 'org_admin'`.",
      },
      {
        type: "h3",
        text: "Client-side routing and unvisited POST actions",
      },
      {
        type: "p",
        text: "If a scanner fetches `GET /dashboard` without executing the client router or supplying valid session cookies, it receives a 302 redirect to `/login` or an empty app shell `<div id=\"__next\"></div>`. Every API mutation, file upload handler, webhook receiver, and Server Action sitting behind that shell remains completely invisible. You get a spotless report that literally never touched a single `POST` handler.",
      },
      {
        type: "h3",
        text: "GraphQL introspection disabled in production",
      },
      {
        type: "p",
        text: "Many teams rightly turn off GraphQL schema introspection in production to slow down automated reconnaissance. Fair move—until someone runs an unauthenticated black-box scan expecting it to test every resolver! Without an exported schema or recorded client traffic, the scanner sees one opaque `/graphql` endpoint returning `HTTP 400 Bad Request` to generic probes and moves on. A clean scan against `/graphql` with introspection off tells you almost nothing about authorization or injection risks inside your mutations.",
      },
      {
        type: "h3",
        text: "Tenant IDs and role-dependent branches",
      },
      {
        type: "p",
        text: "Even when you pass one valid login cookie to an automated assessment, that single user only exercises one tenant's records and one permission tier. What if a billing export endpoint only renders for enterprise admins, or an invoice download route leaks cross-tenant data when User B requests User A's UUID? Single-user crawling cannot tell whether an `HTTP 200` belongs to the signed-in user or a neighbor. You need paired-account testing—or targeted manual authorization review—before calling multi-tenant routes verified.",
      },
      {
        type: "h2",
        text: "HTTP signals that mislead both scanners and humans",
      },
      {
        type: "p",
        text: "Dynamic scanners love clues in HTTP headers and HTML markup, and so do attackers. Problem is, clues lie in both directions. Stripping `Server` or `X-Powered-By` headers stops casual version fingerprinting, which occasionally tricks shallow scanners into skipping framework checks altogether—yielding a clean report purely out of ignorance! Conversely, CDNs and reverse proxies sometimes cache older `ETag` or `/_next/static/` chunk hashes during partial rollouts, making half your edge nodes look outdated while the origin is patched.",
      },
      {
        type: "p",
        text: "Check real responses with `curl -sI https://your-site.example` and inspect headers like `x-vercel-id`, `cf-ray`, `cache-control`, and `set-cookie`. If a scan ran against a cached marketing page returning `HTTP 200` with `x-vercel-cache: HIT`, the scanner mostly talked to CDN edge memory instead of your application runtime. That is fine for checking HSTS and CSP headers on static assets, and completely useless for proving server-side code execution paths are safe.",
      },
      {
        type: "quote",
        text: "Absence of evidence in an external scan is not evidence of absence in your dependency graph.",
        attribution: "Field rule for post-advisory triage",
      },
      {
        type: "h2",
        text: "Turning ambiguity into a clean, defensible security ticket",
      },
      {
        type: "p",
        text: "When leadership asks 'Are we vulnerable to this CVE?', vague answers like 'Our scan was clean' create chaos later during audits or incidents. Replace hand-waving with a structured triage note that any engineer or auditor can verify six months down the road.",
      },
      {
        type: "ul",
        items: [
          "Write down the exact service name, public hostname, and hosting project so nobody confuses a marketing site with the billing API.",
          "Link the primary vendor advisory and NVD entry, noting the exact affected versions and any required runtime condition.",
          "Paste the resolved package version and build identifier or container image digest inspected from production—not a guess from memory.",
          "Record the external scan target URL, timestamp, authentication mode, and explicit coverage limits alongside the dependency check.",
          "Assign one unambiguous status: affected and patch pending, patched deployment verified with evidence, not applicable with documented proof, or unresolved pending inventory.",
        ],
      },
      {
        type: "p",
        text: "Notice how 'unresolved pending inventory' protects everyone. It stops premature celebration, gives the on-call engineer a clear next step, and leaves an honest trail if a regulator or enterprise customer asks how your team handled an emergency CVE.",
      },
      {
        type: "h2",
        text: "Running a fifteen-minute CVE drill before anyone panics",
      },
      {
        type: "p",
        text: "Wait until a real zero-day breaks on a Tuesday morning and watch how fast Slack turns into performance art. Half the channel drops vendor blog posts, someone asks if the WAF protects everything, and somebody else restarts a staging pod 'just in case.' Teams that handle these mornings smoothly do not move faster because they type quicker. They move faster because they run the exact same fifteen-minute drill every time.",
      },
      {
        type: "p",
        text: "Minutes zero to five belong strictly to reading the primary advisory and writing down the exact component matrix. Which packages, which version boundaries, and which runtime modes trigger the bug? If an advisory explicitly limits impact to App Router deployments with React Server Components enabled, a static marketing brochure built with plain HTML exports goes straight to the low-risk pile—after you verify its build output actually matches that assumption.",
      },
      {
        type: "p",
        text: "Minutes five to ten belong to artifact inventory across every reachable environment. Pull the live deployment identifiers from your hosting provider, Kubernetes cluster, or container registry. Inspect the locked versions inside those running artifacts, not the feature branch on your screen. Pay special attention to preview URLs, partner portals, and forgotten staging subdomains that share production database credentials or SSO trust.",
      },
      {
        type: "p",
        text: "Minutes ten to fifteen belong to scoping dynamic verification honestly. If your DAST tool publishes a verified, non-destructive check for the CVE, run it against authorized targets and log which hostnames and authenticated paths it covered. If no reliable probe exists yet—which is common in the first twenty-four hours—do not run a random clean baseline scan just to manufacture comfort. Patch the confirmed artifacts first, verify the new digests are serving traffic, and then run your runtime baseline checks to ensure the hurried deploy did not crack open headers, cookies, or error handlers.",
      },
      {
        type: "h2",
        text: "How DAST and MyPentest actually fit into CVE response",
      },
      {
        type: "p",
        text: "If dynamic scans cannot guarantee detection of every brand-new CVE, why run them at all during vulnerability response? Because real incidents rarely happen in sterile isolation. Attackers who exploit a newly disclosed framework bug often pivot using exposed `.env` backups, overly permissive CORS headers, debug endpoints, or broken object-level access controls on adjacent APIs. Meanwhile, rushed emergency patches frequently break security headers, re-enable verbose error pages, or drop authentication checks on refactored routes.",
      },
      {
        type: "p",
        text: "Running an authorized assessment with MyPentest gives you a clean baseline for supported web checks—headers, cookies, CORS, exposed files, differential injection checks, and paired-account access control when test accounts are configured. Just as important, its report explicitly separates findings, passed checks, unchecked items, and scope limits. Pair that runtime evidence with your lockfile and deployment verification instead of asking any external scanner to carry weight it was never built to hold. Specifically, this article does not claim that MyPentest detects every newly disclosed CVE; unless a report documents an applicable check, keep the named CVE tied to your software inventory.",
      },
      {
        type: "h2",
        text: "What to do the next time someone waves a green scan report",
      },
      {
        type: "p",
        text: "Next time a clean PDF lands in Slack five minutes after a critical CVE drops, smile politely, ask three questions, and save yourself a midnight incident page. First: which exact hostnames and authenticated routes did that scan actually reach? Second: did the tool even have a verified check for this new CVE, or did it just test last month's rulebook? Third: what version of the affected package is running inside the live production build right now?",
      },
      {
        type: "p",
        text: "Answer those three questions in writing and you turn a misleading green badge into real operational clarity. Keep unknowns visible until someone checks them, verify deployments rather than git branches, and let each security tool answer the exact question it was built to solve.",
      },
    ],
    related: [
      { label: "Why a vulnerability scan stays incomplete", href: "/blog/partial-security-scan-result-meaning" },
      { label: "Our scanner benchmark, with every miss", href: "/blog/mypentest-benchmark-48-web-flaws" },
      { label: "Run a website security scan", href: "/mypentest" },
      { label: "See the example report and coverage section", href: "/mypentest/example-report" },
      { label: "Verify a deployed React or Next.js patch", href: "/blog/verify-react-nextjs-security-patch-production" },
      { label: "NIST SP 800-115: Information Security Testing Guide", href: "https://csrc.nist.gov/pubs/sp/800/115/final" },
      { label: "OWASP Vulnerability Scanning Tools guidance", href: "https://owasp.org/www-community/Vulnerability_Scanning_Tools" },
      { label: "OWASP Dynamic Application Security Testing guide", href: "https://owasp.github.io/DevSecOpsGuideline/2-Process/2-4-Test/2-4-2-Dynamic-Application-Security-Testing/" },
      { label: "Verizon 2026 Data Breach Investigations Report", href: "https://www.verizon.com/business/resources/Td15/reports/2026-dbir-data-breach-investigations-report.pdf" },
    ],
  },
  {
    slug: "verify-react-nextjs-security-patch-production",
    title: "Verify a React or Next.js Patch in Production",
    description: "Practical React and Next.js patch verification checklist: check resolved lockfile dependencies, build artifacts, replicas, and preview URLs.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "verify Next.js security patch",
      "React2Shell patch verification",
      "check package-lock.json CVE",
      "Next.js production build audit",
      "CVE-2025-55182 remediation",
      "React Server Components patch",
    ],
    breachSummary: {
      incident: "React2Shell (CVE-2025-55182 / CVE-2025-66478) unverified production rollouts",
      whatHappened:
        "Teams bumped React or Next.js versions in package.json and merged pull requests, yet production containers, secondary replicas, or forgotten preview deployments continued serving vulnerable react-server-dom code.",
      whyItHappened:
        "Caret ranges, stale lockfiles, cached CI layers, framework-bundled internal copies, and partial rolling deployments routinely allow old server-side React artifacts to stay live after Git looks clean.",
      affected:
        "React 19.0.0–19.2.0 Server Components packages and Next.js 15.x, 16.x, and 14.3+ canary App Router deployments",
      dateOrWindow: "Disclosed December 3, 2025; actively exploited in December 2025 and listed in CISA KEV",
    },
    body: [
      {
        type: "p",
        text: "Bumping a version number in `package.json` is not patching production. It is editing a text file in Git. Between that tidy two-line pull request and the Node worker actually parsing incoming HTTP requests sits a long, slippery obstacle course: lockfile resolution, transitive package hoisting, monorepo workspaces, CI Docker layer caches, CDN rollouts, canary traffic splits, and those preview URLs nobody remembers deploying last quarter.",
      },
      {
        type: "p",
        text: "When React2Shell (`CVE-2025-55182`, initially cross-referenced by Next.js under `CVE-2025-66478`) hit in December 2025 with a CVSS 10.0 rating, plenty of teams discovered that painful gap the hard way. An engineer would change `\"next\": \"^15.2.0\"` to `\"next\": \"^15.2.6\"`, watch the green checkmark appear in GitHub, declare victory in Slack, and go make tea. Meanwhile, `npm install` hadn't regenerated `package-lock.json` on the build runner, or the multi-stage Dockerfile copied a cached `.next` layer, or the second Kubernetes region silently failed a health check and kept serving the vulnerable container from Tuesday.",
      },
      {
        type: "p",
        text: "If you want to verify a React or Next.js security patch in production without fooling yourself, you have to trace a chain of custody from the primary advisory all the way to the running process answering customer DNS queries. Let's walk through how real platform engineers verify that chain step by step.",
      },
      {
        type: "h2",
        text: "Start with the exact advisory matrix for your release line",
      },
      {
        type: "p",
        text: "Every emergency upgrade starts with reading the primary vendor notice rather than copying a version string out of someone else's postmortem. For React2Shell (`CVE-2025-55182`), React's December 3, 2025 advisory flagged unsafe deserialization in the Flight protocol inside `react-server-dom-webpack`, `react-server-dom-turbopack`, and `react-server-dom-parcel` across versions `19.0.0`, `19.1.0`, `19.1.1`, and `19.2.0`. The upstream fixes landed in `19.0.1`, `19.1.2`, and `19.2.1`.",
      },
      {
        type: "p",
        text: "Downstream in Next.js, App Router applications on `15.x`, `16.x`, and canary builds from `14.3.0-canary.77` onward needed line-specific patches (`15.0.5`, `15.1.9`, `15.2.6`, `15.3.6`, `15.4.8`, `15.5.7`, `16.0.7`, or newer patched releases—plus Vercel's `npx fix-react2shell-next` helper). Older `13.x` and stable `14.x` releases or pure Pages Router apps without Server Components sat outside that specific advisory's blast radius.",
      },
      {
        type: "p",
        text: "Notice two traps here. First, minimum patched versions age quickly. A release that closed `CVE-2025-55182` in December does not automatically shield you from follow-on Server Components denial-of-service or source-exposure disclosures or later Next.js updates. Second, framework packages often bundle or pin their own compiled copy of React Server DOM internals. Updating `react` to `19.2.1` at the root while leaving Next.js on `15.2.3` leaves the bundled vulnerable runtime sitting intact inside `node_modules/next/dist/compiled`.",
      },
      {
        type: "callout",
        text: "Treat an advisory's fixed version as a floor for that specific CVE only, and verify the framework package itself—not just top-level react and react-dom entries.",
      },
      {
        type: "h2",
        text: "Check the resolved dependency tree, not the manifest wishes",
      },
      {
        type: "p",
        text: "`package.json` is a wish list; your lockfile and `node_modules` are what actually shipped. That distinction matters more in JavaScript than in almost any other ecosystem because transitive duplication happens quietly whenever two packages request incompatible peer ranges.",
      },
      {
        type: "h3",
        text: "Inspect every copy in the workspace tree",
      },
      {
        type: "p",
        text: "Run your package manager's tree query from the workspace root and inside each app package. Under npm, `npm ls next react react-dom react-server-dom-webpack react-server-dom-turbopack` prints every resolved copy, including nested copies buried three levels deep under an internal UI library or Storybook plugin. Under pnpm, `pnpm why -r next react-server-dom-webpack` catches workspace mismatches across monorepo folders. Under Yarn Berry, `yarn why react-server-dom-webpack` shows the exact resolution chain.",
      },
      {
        type: "p",
        text: "Look closely for multiple versions of the same package side by side. I once watched a monorepo team patch `apps/web/package.json` while `apps/checkout/package.json`—which lived in the same repository and deployed to `/checkout` via reverse proxy—stayed pinned to an unpatched Next.js minor release for three extra days. Nobody noticed because the root CI check only printed the top-level summary.",
      },
      {
        type: "h3",
        text: "Beware lockfile drift and non-frozen installs",
      },
      {
        type: "p",
        text: "The npm documentation draws a sharp line between `npm install` and `npm ci`. While `npm install` can modify lockfiles or resolve flexibly depending on flags, `npm ci` wipes `node_modules`, strictly requires `package-lock.json` to match `package.json`, and installs the exact locked tree verbatim. If your production Dockerfile still runs `npm install` instead of `npm ci` (or `pnpm install --frozen-lockfile`), your local machine and your CI runner might silently install different patch versions on Tuesday morning.",
      },
      {
        type: "p",
        text: "When you upgrade a vulnerable package, inspect the diff of `package-lock.json`, `pnpm-lock.yaml`, or `yarn.lock` directly in the pull request. Confirm that every matching `resolved` tarball URL and `version` field moved to the patched release. If the PR diff touches `package.json` with zero lines changed in the lockfile, stop right there—the fix never resolved.",
      },
      {
        type: "table",
        caption: "Dependency verification checks across package managers and monorepos",
        head: ["Layer", "What engineers often assume", "What can silently fail", "Command or artifact to verify"],
        rows: [
          [
            "Manifest (`package.json`)",
            "Caret `^15.2.6` guarantees latest patch",
            "Existing lockfile pins older `15.2.3` resolution",
            "Review lockfile diff alongside `package.json`",
          ],
          [
            "Transitive tree",
            "One root version serves all workspaces",
            "Nested workspace or tool pins an older copy",
            "`npm ls next react-server-dom-webpack` or `pnpm why -r`",
          ],
          [
            "Framework internals",
            "Bumping `react` updates RSC everywhere",
            "Next.js bundles compiled React DOM copies",
            "Verify exact `next` version and `node_modules/next/package.json`",
          ],
          [
            "CI install step",
            "Build installs what Git committed",
            "Non-frozen `install` drifts or uses stale cache",
            "Enforce `npm ci` / `pnpm install --frozen-lockfile`",
          ],
          [
            "Override / resolution rules",
            "`overrides` forced the safe version",
            "Syntax typo scoped override only to direct dep",
            "Inspect resolved version in generated SBOM or lockfile",
          ],
        ],
      },
      {
        type: "h2",
        text: "Audit the built artifact, not just the source repository",
      },
      {
        type: "p",
        text: "Even a spotless lockfile does not guarantee a clean production artifact. Modern build pipelines cache aggressively because nobody likes waiting twelve minutes for `next build` to compile TypeScript and bundle routes. That speed comes with a sneaky risk during security patches.",
      },
      {
        type: "p",
        text: "Look at how Turbo, GitHub Actions caches, and multi-stage Docker builds behave. If a Dockerfile restores `.next/cache` or copies an intermediate `deps` stage keyed off a sloppy cache hash, or if an engineer hotfixes an image tag manually without disabling layer cache (`--no-cache`), old compiled server chunks can hitchhike straight into the shiny new container image.",
      },
      {
        type: "ul",
        items: [
          "Rebuild production artifacts from a clean cache state (`--no-cache` in Docker or clean build toggle on your PaaS) whenever patching an RCE-class framework flaw.",
          "Capture the immutable container image SHA-256 digest (`repo/app@sha256:...`) or platform deployment ID produced by that clean build, rather than tracking mutable tags like `:latest` or `:prod`.",
          "Inspect what is actually inside the built image before rollout. Running `docker run --rm --entrypoint node <digest> -e \"console.log(require('./node_modules/next/package.json').version)\"` takes two seconds and removes all guesswork.",
          "For standalone Next.js output (`output: 'standalone'`), check the copied `node_modules` inside `.next/standalone` because file tracing bundles only resolved runtime files into that folder.",
          "Generate and attach a fresh SBOM or `npm audit --omit=dev --json` snapshot directly from the built artifact directory so compliance and incident teams see the exact runtime package inventory.",
        ],
      },
      {
        type: "p",
        text: "That standalone output detail catches people off guard all the time. If your Dockerfile builds in stage one and copies `.next/standalone` into stage two, make sure your verification script checks `.next/standalone/node_modules/next/package.json`, not the builder stage that got discarded.",
      },
      {
        type: "h2",
        text: "Follow the build into every live production replica",
      },
      {
        type: "p",
        text: "Now you have a verified container digest or platform deployment ID holding patched code. Congratulations—you are halfway done. Now you have to prove that every single worker handling real traffic is actually running that digest.",
      },
      {
        type: "p",
        text: "Mixed-version states happen constantly in real infrastructure. A Kubernetes `Deployment` hits an OOMKill or image-pull rate limit in `ap-south-1`, leaving two old pods silently serving traffic while `us-east-1` rolls cleanly. An ECS blue-green target group fails its deregistration drain because a websocket stayed open. A Cloudflare Worker or edge middleware route keeps forwarding `/blog` or `/checkout` to a legacy origin pool nobody remembered was still wired into the load balancer.",
      },
      {
        type: "ol",
        items: [
          "Query the orchestrator or PaaS API for every active deployment, pod, task, or serverless function backing customer hostnames. In Kubernetes, check `kubectl get pods -A -o jsonpath='{range .items[*]}{.metadata.name}{\"\\t\"}{.status.containerStatuses[0].imageID}{\"\\n\"}{end}'` to confirm every running pod shares the patched `sha256` digest.",
          "Check every region, availability zone, and canary traffic split. Verify that zero weight remains routed to the pre-patch deployment alias.",
          "Inspect `.next/BUILD_ID` or inject a safe build commit SHA into an internal health endpoint or response header (without leaking dependency versions publicly) so your release script can verify which commit is answering live requests across regions.",
          "Audit secondary services in the same product family: admin portals, documentation apps, marketing sites, partner dashboards, webhook processors, and background SSR renderers.",
          "Verify rollback safety. If someone triggers an emergency rollback tomorrow because of a CSS glitch, will your pipeline revert to the pre-patch vulnerable build? Mark the previous unpatched image or deployment as blocked from rollback.",
        ],
      },
      {
        type: "p",
        text: "Blocking rollback to the vulnerable artifact sounds dramatic until the first time an exhausted on-call engineer sees a minor layout regression at 02:00 a.m. and instinctively clicks 'Promote previous deployment.' NIST SP 800-40 Rev. 4 frames patching as preventive maintenance tied to operational change control; locking out known-exploited revisions is one of the cheapest safety rails you can build.",
      },
      {
        type: "h2",
        text: "Hunt down forgotten previews, branch URLs, and old containers",
      },
      {
        type: "p",
        text: "Here is the scene nobody puts in the architecture slide deck: your main production domain `app.example.com` is spotless on `next@15.5.7`, while `app-git-feature-sso-team.vercel.app`—deployed nine days ago with `next@15.2.1` and connected to your staging or production database—is still wide open to the public internet.",
      },
      {
        type: "p",
        text: "On platforms that generate immutable per-deployment URLs automatically, patching production does not touch historical preview deployments. Each old deployment keeps its own snapshot of `node_modules` and its own environment variables until you restrict access or delete it. And automated exploit scanners do not limit themselves to apex domains; they scrape Certificate Transparency logs, GitHub PR comments, and search indexes for generated preview hostnames.",
      },
      {
        type: "p",
        text: "During patch verification, export the full deployment list from your hosting provider's dashboard or CLI. Filter for any deployment created before the patch commit that remains live and externally reachable. Either promote a clean protection policy (requiring platform authentication across all preview/branch URLs), redeploy active long-lived branches from the patched base, or retire obsolete builds outright. Record that cleanup in the remediation ticket alongside your production proof.",
      },
      {
        type: "h2",
        text: "Handling transitive overrides, Edge Runtime myths, and self-hosted proxies",
      },
      {
        type: "p",
        text: "Not every codebase upgrades Next.js cleanly in five minutes. Maybe a major UI kit pins an older peer dependency, or a legacy route depends on experimental behavior changed in the newest minor version. In those moments engineers reach for `overrides` in npm or `pnpm.overrides` to bump `react-server-dom-webpack` directly. That workaround can work in emergencies when official guidance allows it, yet it demands extra verification because Next.js compiles parts of its server runtime directly into its distribution bundle.",
      },
      {
        type: "p",
        text: "Don't guess whether an override touched the code actually executing on your server. Unpack or inspect the actual files under `node_modules/next/dist/compiled` and run `npm ls --all` to prove no dual version stayed pinned. Even better, upgrade Next.js itself to the official patched minor/patch line as soon as your integration tests pass, rather than living permanently on fragile override glue.",
      },
      {
        type: "p",
        text: "Another subtle pitfall shows up in hybrid deployments split between Edge Runtime middleware and Node.js App Router pages. Because React2Shell's `CVE-2025-55182` advisory noted that pure Edge Runtime and Pages Router deployments sat outside that specific RCE vector, teams running mixed apps sometimes breathe easy too early. One single `/app/api/` route or marketing page rendered via Node App Router reintroduces the Flight deserialization parser into the live deployment bundle. Check `.next/server/app-paths-manifest.json` and `.next/routes-manifest.json` in your build artifact to see which routes actually run on the Node server runtime versus Edge.",
      },
      {
        type: "p",
        text: "Self-hosted clusters behind Nginx, Envoy, or Cloudflare introduce one more verification step: confirming you don't have a split-brain proxy routing `/_next` static chunks to one bucket while `/api` or RSC POST requests hit an older upstream pool. Run `curl -sI` against both HTML document routes and an RSC navigation request (sending `RSC: 1`) across every edge POP or origin pool, checking deployment headers or internal trace IDs so you know stale origins are completely drained.",
      },
      {
        type: "h2",
        text: "Automating lockfile and digest checks in CI without slowing releases",
      },
      {
        type: "p",
        text: "Once you survive one emergency framework weekend, make the next one boring by baking three lightweight checks into your release pipeline. None of these require fancy tooling or brittle heuristics—just deterministic bash or Node scripts reading files you already generate:",
      },
      {
        type: "ol",
        items: [
          "Fail CI builds if `package.json` changed without a matching lockfile update, or if installs run with `npm install` instead of `npm ci` / `pnpm install --frozen-lockfile`. That single rule stops phantom lockfile drift cold.",
          "Emit a compact `artifact-manifest.json` inside your container image or build output listing the Git commit SHA, build timestamp, Node version, and exact resolved versions of `next`, `react`, `react-dom`, and any `react-server-dom-*` packages.",
          "Require every production deploy job to log the live container `sha256` digest or platform deployment ID into your change log, alongside the active region list, so verification queries match live traffic instead of Git commits.",
          "Schedule a weekly cleanup script against your PaaS API to expire unreferenced preview deployments older than fourteen days and alert if any public preview lacks deployment protection.",
        ],
      },
      {
        type: "p",
        text: "Notice how little friction those four steps add during ordinary feature weeks. Yet when a Friday advisory drops, you immediately answer 'which commit, which container digest, which regions, and which previews' in ninety seconds instead of waking up three platform engineers to SSH into production.",
      },
      {
        type: "h2",
        text: "Real rollout pitfalls across Vercel, AWS ECS, and self-managed Node",
      },
      {
        type: "p",
        text: "Different hosting architectures fail patch verification in distinct ways, and knowing your platform's quirks keeps you from chasing ghosts. On managed platforms like Vercel, your biggest blind spot is rarely the primary production alias—it is historical preview deployments and branch aliases created prior to the fix, plus ISR cache entries or edge middleware pinning older assumptions. Always inspect both the active production deployment ID and the list of unprotected preview builds created before the advisory timestamp.",
      },
      {
        type: "p",
        text: "On AWS ECS or Fargate, task definitions frequently reference a mutable `:prod` ECR tag rather than an immutable `@sha256:...` digest. When an autoscaling event spins up an extra task twenty minutes later or an old task fails health checks and restarts, two services can quietly run images compiled hours apart unless your deployment script pins immutable digests and sets `deploymentCircuitBreaker` cleanly.",
      },
      {
        type: "p",
        text: "On bare-metal VMs running PM2 or systemd behind Nginx, watch out for stale Node module caches and partial cluster reloads. A `pm2 reload` that encounters an uncaught exception on worker three can leave older workers running in memory while workers zero through two picked up the updated disk bundle. Checking `pm2 list` uptime and restart counters—or better yet, replacing immutable instances via blue-green target groups—prevents split-brain process trees where half your CPU cores still run last Tuesday's React runtime.",
      },
      {
        type: "h2",
        text: "Test real application behavior without breaking security controls",
      },
      {
        type: "p",
        text: "Security upgrades across minor framework lines occasionally shift serialization edge cases, strict header defaults, or Server Action payload checks. Before calling the rollout healthy, run smoke tests against actual user journeys in the live environment.",
      },
      {
        type: "ul",
        items: [
          "Walk through sign-in, session refresh, OAuth callbacks, and sign-out in a real browser session to confirm cookies and middleware redirects still fire cleanly.",
          "Exercise Server Actions, form submissions, and dynamic `next/og` or image-optimization routes while watching server logs for unexpected deserialization rejections or HTTP 500 spikes.",
          "Confirm CDN cache invalidation if stale HTML chunks referencing removed JavaScript hashes could strand returning visitors on broken client bundles.",
          "Check `curl -sI` responses on key routes to make sure HSTS, CSP, `X-Frame-Options`, and `Cache-Control` headers survived any middleware or config edits made during the hurry.",
        ],
      },
      {
        type: "p",
        text: "Keep diagnostic logging clean while doing this. Never turn on verbose environment dumps or print incoming request bodies to public error pages just to debug a post-patch 500 error. A surprising number of teams fix an RCE cleanly and immediately leak an API key in a hastily added stack trace.",
      },
      {
        type: "h2",
        text: "Separate patch verification from secret rotation and breach checks",
      },
      {
        type: "p",
        text: "Patching stops tomorrow's exploit from using that specific hole. It does not erase what might have walked through the door while the unpatched build sat exposed online. Next.js's React2Shell guidance explicitly warned teams whose applications were unpatched and online during the active exploitation window to rotate application secrets after patching and redeploying.",
      },
      {
        type: "p",
        text: "Be deliberate about order of operations here. If you rotate database passwords or signing keys *before* every unpatched replica and public preview is offline, an attacker hitting a lingering unpatched worker can simply read the shiny new `process.env` secrets straight out of memory. Patch and drain all vulnerable workers first, confirm zero unpatched endpoints remain reachable, then rotate secrets, revoke active sessions if warranted, and redeploy.",
      },
      {
        type: "p",
        text: "Also inspect logs from the exposure window for anomalies: unexpected outbound connections from web workers, strange child processes (`sh`, `curl`, `wget`, `base64`), anomalous `POST` bursts hitting RSC endpoints, or unfamiliar IAM key usage. Patch verification closes the entry point; exposure investigation checks whether anyone already used it.",
      },
      {
        type: "h2",
        text: "Where a runtime website scan fits after deployment",
      },
      {
        type: "p",
        text: "Once the patched artifact is live across every region and obsolete previews are locked down, running a runtime website assessment adds a helpful second check on your observable perimeter. You can run MyPentest against an authorized site to verify supported checks—security headers, cookie flags, CORS policies, exposed files, and application behavior—and compare findings and unchecked coverage against your pre-patch baseline.",
      },
      {
        type: "p",
        text: "Keep the boundaries crystal clear in your release ticket. A clean MyPentest report confirms those supported runtime checks passed against the reachable surface; it does not independently prove that a React2Shell lockfile fix is active inside every container or guarantee detection of every React and Next.js CVE. Let artifact inspection prove package versions, orchestrator state prove live digests, and runtime scanning verify exposed web posture.",
      },
      {
        type: "h2",
        text: "The closure receipt every engineering lead should demand",
      },
      {
        type: "p",
        text: "When you close a React or Next.js security ticket, future-you—or an external auditor six months from now—should be able to reconstruct the whole story in two minutes without digging through expired Slack threads. Attach five artifacts to the ticket before hitting Done: the primary advisory link and affected-service decision, the lockfile commit SHA and `npm ls` / `pnpm why` output, the clean build ID or container `sha256` digest, orchestrator proof that every live replica and preview inventory matches that digest, and confirmation of whether post-patch secret rotation and exposure log review were completed.",
      },
      {
        type: "p",
        text: "That five-part receipt takes maybe ten extra minutes on patch day. Compared to discovering an unpatched regional pod or an exposed preview deployment three weeks later, it is the best ten minutes your team will spend all year.",
      },
      {
        type: "h2",
        text: "Verifying static assets, CDN edge caches, and server action routes together",
      },
      {
        type: "p",
        text: "One sneaky edge case trips up teams even after every pod and serverless worker reports the new build SHA: stale edge caching during the rollout window. Next.js pairs hashed static client bundles under `/_next/static/chunks/` with server-side route manifests and Server Action IDs. If an aggressive CDN rule caches HTML documents or stale Server Action manifests past a security deploy, returning visitors can post older action IDs to newer servers—generating noisy `404` or deserialization warnings in logs—or worse, a misconfigured cache key might serve stale pre-patch RSC flight payloads from an edge POP.",
      },
      {
        type: "p",
        text: "Check your CDN cache rules on `/_next/data`, RSC requests carrying the `RSC: 1` header, and dynamic Server Action `POST` routes. Verify with `curl -sI` from two distinct geographic POPs that dynamic pages emit appropriate `Cache-Control` headers and matching deployment identifiers, and purge stale edge HTML caches right after the patched origin finishes rolling out globally.",
      },
    ],
    related: [
      { label: "Website security checklist for 2027", href: "/blog/website-security-checklist-2027" },
      { label: "Official Next.js React Server Components RCE advisory", href: "https://nextjs.org/blog/CVE-2025-66478" },
      { label: "React official CVE-2025-55182 security advisory", href: "https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components" },
      { label: "Current Next.js release and security announcements", href: "https://nextjs.org/blog" },
      { label: "NIST SP 800-40 Rev. 4: Enterprise Patch Management", href: "https://csrc.nist.gov/pubs/sp/800/40/r4/final" },
      { label: "npm docs: package-lock.json", href: "https://docs.npmjs.com/cli/configuring-npm/package-lock-json" },
      { label: "Run a website security scan", href: "/mypentest" },
      { label: "What a clean scan can establish", href: "/blog/website-vulnerability-scan-clean-report-cve-coverage" },
    ],
  },
  {
    slug: "suspected-rce-website-incident-response-checklist",
    title: "Suspected Website RCE: Incident Checklist",
    description: "What website owners should do after suspected remote code execution: contain exposure, preserve logs, rotate secrets, and verify the clean build.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "suspected RCE incident response",
      "website RCE checklist",
      "remote code execution containment",
      "NIST SP 800-61 Rev 3",
      "CISA RCE playbook",
      "secret rotation after RCE",
    ],
    breachSummary: {
      incident: "Unauthenticated web server Remote Code Execution (RCE) triage and containment",
      whatHappened:
        "Malicious payloads targeting deserialization, template injection, or command execution flaws run arbitrary code inside live web application workers, exposing environment variables, cloud IAM roles, databases, and persistence backdoors.",
      whyItHappened:
        "Under emergency RCE pressure, teams frequently reboot servers before capturing volatile artifacts, apply dependency patches without rotating exposed secrets, or overlook modified CI/CD workflows and secondary cloud credentials.",
      affected:
        "Internet-facing web servers, SSR/RSC application runtimes, API backends, and downstream cloud or database resources",
      dateOrWindow: "Critical first-hour to 72-hour post-disclosure exploitation window",
    },
    body: [
      {
        type: "p",
        text: "Few Slack pings raise your heart rate faster than someone from infrastructure pasting a screenshot of `curl http://169.254.169.254` or `/bin/sh -c` inside a Node or Python worker's process tree. Your first instinct is to slam the big red restart button, deploy a patch, and pretend nothing happened. Resist that instinct for ninety seconds. Rebooting a compromised container without capturing logs or isolating network egress is the digital equivalent of mopping a crime scene before calling the detective.",
      },
      {
        type: "p",
        text: "Remote code execution means an outsider may have run arbitrary commands inside your server process with whatever filesystem permissions, environment variables, and cloud identity roles that worker holds. Even so, an urgent RCE advisory landing in the news does not automatically mean your server is owned. Likewise, a bizarre log line or an unfamiliar child process does not yet tell you how far someone went. Disciplined incident response keeps those three states—exposure, suspicious activity, and confirmed compromise—strictly separated while moving fast enough to stop bleeding.",
      },
      {
        type: "p",
        text: "NIST SP 800-61 Rev. 3 (published April 2025 as a Cybersecurity Framework 2.0 community profile) and CISA's Incident & Vulnerability Response Playbooks both emphasize connecting technical containment directly to evidence preservation, asset identification, and controlled recovery. This checklist translates those frameworks into concrete steps for website and web-API operators staring at a suspected RCE.",
      },
      {
        type: "h2",
        text: "First ten minutes: separate exposure, suspicion, and confirmed breach",
      },
      {
        type: "p",
        text: "Open a plain incident document immediately—not a sprawling ten-thread chat argument—and write down timestamps in UTC alongside whoever holds authority over DNS, hosting, and cloud IAM. Before tearing down infrastructure or emailing customers, classify what you actually know right now.",
      },
      {
        type: "ul",
        items: [
          "Exposure without indicators means your deployed software version matches a vulnerable advisory (for example, unpatched React Server Components under CVE-2025-55182 or an unpatched framework release), and the route was reachable from the internet. Treat it as urgent remediation plus a targeted log sweep.",
          "Suspicious activity means monitoring caught anomalous indicators—an unexpected `POST` burst to an action endpoint, strange outbound DNS lookups, a sudden CPU spike in a web worker, or an unexplained container restart. Keep labels provisional until evidence confirms or rules out execution.",
          "Confirmed compromise means concrete artifacts prove unauthorized execution or tampering: a dropped webshell, unauthorized SSH key or user account, `whoami`/`id` output in stderr logs, unexpected IAM AssumeRole calls from web worker roles, or unauthorized database exports.",
        ],
      },
      {
        type: "p",
        text: "Why obsess over these labels? Because leadership, legal counsel, and customers read 'we found a vulnerability' very differently from 'someone ran code on our checkout host.' Keeping facts separate from guesses protects your credibility when you brief stakeholders later.",
      },
      {
        type: "h2",
        text: "Contain without scrubbing the evidence you need",
      },
      {
        type: "p",
        text: "The Canadian Centre for Cyber Security's compromise response guidance warns explicitly against casual reboots because volatile memory, active network sockets, and ephemeral container filesystems vanish on shutdown. Yet leaving an actively exploited worker wide open to the internet while you read forensic tutorials is obviously reckless. You balance both by cutting attacker reachability first while snapshotting the host or pod before terminating it.",
      },
      {
        type: "h3",
        text: "Serverless and managed PaaS platforms",
      },
      {
        type: "p",
        text: "On Vercel, Render, Cloudflare, or AWS Lambda, you rarely own a persistent disk to image. Your containment levers are disabling public routing to the suspect deployment, blocking traffic at the WAF/CDN edge, revoking active API tokens or short-lived OIDC/IAM trust immediately if unauthorized calls appear, and exporting platform request logs, function execution logs, and deployment audit logs before retention windows roll over.",
      },
      {
        type: "h3",
        text: "Containers, Kubernetes pods, and VMs",
      },
      {
        type: "p",
        text: "On Kubernetes or EC2, avoid `kubectl delete pod` as your opening move unless the cluster is actively draining customer funds. Instead, cordon the node, apply a strict `NetworkPolicy` or security-group egress block cutting outbound C2 traffic while stripping the pod from the Service load balancer (`kubectl label pod <name> app-` or moving it out of target group selectors). Then capture `ps auxww`, open sockets (`ss -tupn`), filesystem diffs (`docker diff` or container overlay inspection), `/tmp` contents, and memory/log streams before scaling a clean replacement.",
      },
      {
        type: "callout",
        text: "Cut ingress and outbound egress on the suspect worker before terminating it. An isolated container keeps its filesystem and process clues intact while stopping live command-and-control traffic.",
      },
      {
        type: "table",
        caption: "Evidence sources to capture immediately during suspected web RCE triage",
        head: ["Evidence source", "What it reveals", "Common volatility trap", "Minimum fields to preserve"],
        rows: [
          [
            "Edge / WAF / CDN logs",
            "Exploit `POST` payloads, headers, source IPs, user agents",
            "Short 24–72h retention on basic tiers",
            "UTC timestamp, request URI, headers, status, edge node ID",
          ],
          [
            "App stdout / stderr",
            "Stack traces, deserialization errors, shell spawn output",
            "Lost when ephemeral pods or serverless instances recycle",
            "Full raw JSON log export with container/deployment ID",
          ],
          [
            "Process & socket snapshot",
            "Active reverse shells, cryptominers, unexpected binaries",
            "Wiped instantly by a blind reboot or pod deletion",
            "`ps auxww`, `lsof -i`, `ss -tupn`, `/proc/<pid>/environ` check",
          ],
          [
            "Cloud IAM / audit trail",
            "Metadata token theft, role assumption, key creation",
            "Delayed ingestion or misread timezone offsets",
            "CloudTrail/GCP Audit/Azure Activity logs around window",
          ],
          [
            "Platform deploy history",
            "Unauthorized rollouts, env var edits, webhook changes",
            "Overwritten summaries if not exported as JSON",
            "Actor identity, commit SHA, timestamp, deployment ID",
          ],
        ],
      },
      {
        type: "h2",
        text: "Hunt for the classic post-RCE footprint",
      },
      {
        type: "p",
        text: "Attackers who land code execution inside a web application rarely sit still admiring `uname -a`. Automated RCE worms and human operators usually run a predictable sequence within seconds of getting a shell. Knowing what they touch first speeds up your triage dramatically.",
      },
      {
        type: "ol",
        items: [
          "Check environment variables and mounted secrets first. Almost every web RCE script starts with `env`, `printenv`, or reading `.env`, `/run/secrets/`, and Kubernetes service account tokens at `/var/run/secrets/kubernetes.io/serviceaccount/token`.",
          "Inspect cloud metadata requests. Look for outbound calls to `169.254.169.254` (AWS/GCP/Azure IMDS) or `169.254.170.2` (ECS task metadata) from application workers that never legitimately call those endpoints.",
          "Look for staged tooling in writable scratch folders. Web server users typically cannot write to `/usr/bin`, so payloads drop scripts, binaries, or SSH keys into `/tmp`, `/dev/shm`, `/var/tmp`, or app upload directories.",
          "Check outbound egress spikes to unfamiliar IP addresses, raw paste sites, GitHub raw URLs, or high-numbered ports (`4444`, `8443`, `9001`) right after anomalous HTTP `POST` requests.",
          "Audit CI/CD and source repository logs too. If a web container held a GitHub deploy key, npm token, or cloud CI secret in its environment, an attacker can pivot straight from your web runtime into your build pipeline.",
        ],
      },
      {
        type: "p",
        text: "Notice that fifth point. Teams spend four hours scrubbing a Kubernetes node and completely miss that the web container carried an overly broad `.npmrc` or GitHub PAT in its environment variables. By midnight the server is clean, while a silent commit or rogue repository secret waits inside GitHub Actions.",
      },
      {
        type: "h2",
        text: "Build an honest timeline and normalize every clock",
      },
      {
        type: "p",
        text: "Nothing derails an incident call faster than one engineer reading CloudTrail in UTC, another pasting local laptop logs in IST (`UTC+5:30`), and a database alert arriving in Pacific time. Pick UTC as the single canonical clock inside your incident log and convert every timestamp before merging events.",
      },
      {
        type: "p",
        text: "Record three anchor timestamps in your timeline: first, when the vulnerable build became reachable on any hostname (including staging and preview aliases); second, the earliest suspicious request or runtime anomaly observed in preserved logs; third, when containment blocked further execution. Everything between anchor one and anchor three defines your exposure window—and don't shrink that window prematurely just because your CDN only keeps forty-eight hours of access logs. If logs rolled off before Wednesday, note the blind spot explicitly as 'unobserved prior to Wednesday 00:00 UTC.'",
      },
      {
        type: "h2",
        text: "Recover from a clean artifact—never patch in place on a suspect box",
      },
      {
        type: "p",
        text: "Suppose you confirm—or strongly suspect—that someone ran arbitrary commands on a host. Running `npm install next@latest && pm2 restart all` on that same VM is a terrible recovery plan. Why? Because you have no idea whether the attacker tucked a cron job into `/etc/cron.d`, altered a Node file in `node_modules`, dropped a systemd unit, or added an authorized SSH key.",
      },
      {
        type: "p",
        text: "CISA's playbook and NIST SP 800-61 Rev. 3 both point toward immutable replacement over in-place cleanup whenever execution integrity is uncertain:",
      },
      {
        type: "ul",
        items: [
          "Build the patched application from a verified clean Git commit and lockfile, using a clean CI runner whose credentials were verified or rotated if there is any chance the build environment shared secrets with the compromised host.",
          "Provision fresh containers, serverless deployments, or VM instances from trusted base images rather than reusing the suspect host's filesystem.",
          "Confirm every traffic route—primary domain, `www`, API gateways, webhooks, and public preview URLs—points strictly to the new clean artifact before restoring public ingress.",
          "Keep forensic snapshots of the retired suspect instance in locked storage for investigation rather than deleting them during post-incident tidying.",
        ],
      },
      {
        type: "h2",
        text: "Rotate credentials in the right order—and watch permissions, not just strings",
      },
      {
        type: "p",
        text: "Secret rotation goes wrong in two predictable ways during an RCE panic. Either teams rotate secrets *while* an unpatched replica or public preview URL is still live (handing the attacker fresh passwords on a silver platter), or they only change the database password and forget everything else that worker could read.",
      },
      {
        type: "p",
        text: "Next.js's React2Shell guidance specifically advises rotating application secrets after patching and redeploying if the app sat online unpatched. Do a full credential inventory tied to the compromised process boundary:",
      },
      {
        type: "ul",
        items: [
          "Rotate application signing and encryption keys (`NEXTAUTH_SECRET`, JWT signing secrets, cookie encryption keys, CSRF secrets) and invalidate active user sessions if session forging was possible.",
          "Rotate database credentials, Redis passwords, and third-party API keys (Stripe, Razorpay, email providers, webhook secrets, storage buckets) present in the environment.",
          "Audit cloud IAM roles, service accounts, and OAuth apps accessible from the host. If the worker's IAM role allowed creating new IAM users, access keys, or trust policies, changing the old key is pointless until you remove any newly created persistence principals.",
          "Check external SaaS audit logs (GitHub, Vercel, AWS, Cloudflare, Supabase, MongoDB Atlas) for new tokens, added team members, altered webhook URLs, or snapshot exports created during the exposure window.",
        ],
      },
      {
        type: "p",
        text: "A database password reset feels concrete and heroic. Checking whether someone spawned a read-only IAM user or added an extra SSH key to your staging bastion feels tedious—until you discover that 'tedious' check saved you from round two next Tuesday.",
      },
      {
        type: "h2",
        text: "Avoid confusing a post-recovery web scan with digital forensics",
      },
      {
        type: "p",
        text: "Once the incident lead declares the replacement environment patched, credentials rotated, and routes locked down, teams naturally want external verification before welcoming users back. Running an authorized MyPentest assessment against the restored website is a sensible part of release hygiene: it checks supported perimeter and application behavior—headers, cookie security, CORS, exposed files, injection surfaces, and access control where test accounts are configured—and highlights anything left unchecked.",
      },
      {
        type: "p",
        text: "Just keep expectations grounded in reality. A clean dynamic scan after recovery confirms your restored web surface passed those supported checks at that moment. It is not forensic proof that zero persistence mechanisms linger in your cloud account, not an investigation of past log gaps, and not a detection guarantee for every RCE CVE. Forensics comes from preserved logs, cloud audit trails, and clean rebuilds; runtime scanning checks the live application surface going forward.",
      },
      {
        type: "h2",
        text: "Walking through a realistic RCE incident from minute zero to day three",
      },
      {
        type: "p",
        text: "Checklists feel tidy on paper until something actually catches fire at 01:15 a.m. Let's trace a hypothetical example—nothing fancy, just the kind of messy Tuesday night many SaaS teams run into—to see how these rules hold up under sleep deprivation.",
      },
      {
        type: "p",
        text: "Suppose an observability alert fires at 01:18 UTC: an App Router Node container in `eu-central-1` triggered an outbound DNS lookup to an unknown dynamic-DNS domain right after a wave of `HTTP 500` responses on `/checkout`. The on-call developer checks Git, sees Next.js was bumped in `main` four hours ago, and assumes the alert must be stale. Fortunately, the incident responder checks the running Kubernetes pod's `imageID` and realizes `eu-central-1` hit a horizontal pod autoscaler lock and kept two older unpatched pods alive.",
      },
      {
        type: "h3",
        text: "Hour one: surgical isolation beats panic deletion",
      },
      {
        type: "p",
        text: "Instead of killing the two stale pods, the responder cordons the node, edits the pod labels so the load balancer stops sending customer traffic to them, and applies an egress `NetworkPolicy` blocking all outbound traffic except cluster logging. Next, they exec in once to dump `ps auxww`, `/proc/*/cmdline`, open socket tables, and `/tmp` directory listings, plus pull the last six hours of WAF and stdout logs into a locked S3 evidence bucket. That snapshot reveals a base64-encoded shell command that attempted to curl `169.254.169.254`—blocked by IMDSv2 hop limits—and then dumped `process.env` to `/tmp/.x` before failing on an egress timeout.",
      },
      {
        type: "h3",
        text: "Hour three: full blast-radius accounting",
      },
      {
        type: "p",
        text: "Because `process.env` held the Postgres connection string, Redis password, Stripe webhook secret, and a third-party email API key, the incident moves immediately from 'suspicious activity' to 'confirmed environment exposure.' The team deploys the verified patched container image across every region, confirms zero unpatched pods or public preview URLs remain reachable, and only *then* rotates Postgres credentials, Redis auth, signing keys, and webhook secrets in order. Rolling new database passwords while the two stale pods were still accepting requests would have leaked the new password seconds later.",
      },
      {
        type: "h3",
        text: "Day two and three: checking the quiet corners",
      },
      {
        type: "p",
        text: "With traffic healthy on clean immutable pods, the team still inspects Postgres query logs, Stripe webhook destination logs, email send histories, and cloud audit trails covering the entire window between initial deployment of the vulnerable image and pod isolation. They verify no new admin users appeared in the SaaS database and no unfamiliar webhook endpoints or API tokens were registered. Only after completing those checks does the incident lead move status from active containment to monitored recovery.",
      },
      {
        type: "h2",
        text: "Hardening your hosting architecture before the next RCE drops",
      },
      {
        type: "p",
        text: "Incident response gets dramatically cheaper when your infrastructure assumes a web worker might get compromised someday and refuses to hand it the keys to the kingdom. Five defensive controls slash RCE blast radius before any exploit script ever runs:",
      },
      {
        type: "ul",
        items: [
          "Enforce IMDSv2 with hop-limit `1` on AWS EC2 or disable unnecessary metadata access inside containerized pods so a web worker SSRF or quick RCE probe cannot trivially mint cloud admin tokens.",
          "Block arbitrary outbound internet egress from web server subnets by default, permitting only explicit payment, email, auth, and telemetry endpoints through an egress proxy or allowlist.",
          "Run web application workers as a non-root user with a read-only root filesystem (`readOnlyRootFilesystem: true`), mounting only strictly needed ephemeral scratch paths with `noexec` where the runtime permits.",
          "Split administrative and CI/CD credentials completely away from customer-facing web containers; your storefront worker almost never needs a GitHub token, npm publish key, or IAM user-creation permissions.",
          "Ship centralized immutable logs off-box in real time with at least thirty days of searchable retention so a crashed or compromised pod cannot take its own audit trail down with it.",
        ],
      },
      {
        type: "h2",
        text: "Common RCE triage mistakes that extend the breach",
      },
      {
        type: "p",
        text: "After reading dozens of public postmortems, the same avoidable missteps show up over and over again. None of them happen because engineers are careless; they happen because stress pushes people toward shortcuts that feel productive in minute five and hurt in hour twelve.",
      },
      {
        type: "h3",
        text: "Trusting an external banner or clean health check",
      },
      {
        type: "p",
        text: "Seeing `HTTP 200 OK` on `/healthz` tells you the HTTP listener answered. It tells you zero about whether a reverse shell is humming quietly in a background child process or whether a webshell was written inside a writable static folder. Treat application health endpoints as uptime telemetry, never as integrity verification.",
      },
      {
        type: "h3",
        text: "Tipping off an active operator before cutting persistence",
      },
      {
        type: "p",
        text: "If an attacker established interactive access and you revoke only one visible API key while leaving their SSH key, rogue OAuth app, or secondary IAM role intact, you just alerted them to move faster or trigger destructive cleanup. Map all reachable credentials and persistence paths first during triage, then execute containment and rotation in a coordinated wave.",
      },
      {
        type: "h3",
        text: "Copying raw secrets or customer data into incident channels",
      },
      {
        type: "p",
        text: "During frantic debugging, engineers routinely paste full HTTP `Authorization` headers, session cookies, or database rows into Slack threads or Jira comments. Weeks later, those chat logs become a secondary data-leak problem when auditors review the ticket. Redact tokens and personal data before attaching log snippets, and store raw forensic captures in a restricted, access-logged bucket.",
      },
      {
        type: "h3",
        text: "Skipping verification of CI/CD and third-party webhooks",
      },
      {
        type: "p",
        text: "Even when your application container itself holds no GitHub tokens, attackers often inspect deployment scripts, webhook secrets, and third-party integrations reachable from the same VPC or admin panel. Check GitHub Actions workflow edits, Vercel team members, Cloudflare DNS records, and webhook target URLs before closing the containment phase.",
      },
      {
        type: "h2",
        text: "Decision table: matching RCE evidence to response scope",
      },
      {
        type: "table",
        caption: "How observed RCE indicators change containment, rotation, and reporting decisions",
        head: ["Observed signal", "Classification", "Immediate containment", "Credential & legal follow-up"],
        rows: [
          [
            "Vulnerable version online, zero anomalous logs",
            "Exposure",
            "Patch artifact cleanly and lock/retire stale previews",
            "Rotate sensitive app secrets if advisory recommends; log review",
          ],
          [
            "Exploit `POST` probes blocked `403` at WAF",
            "Attempted probe",
            "Verify WAF covered all hostnames/origins; deploy patch",
            "Confirm origin IPs weren't bypassed directly; document window",
          ],
          [
            "Anomalous `500`s plus strange DNS/egress attempt",
            "Suspicious activity",
            "Isolate worker egress, snapshot logs/procs, replace clean",
            "Investigate cloud IAM and DB queries; stage secret rotation",
          ],
          [
            "Shell command output, webshell, or IMDS call",
            "Confirmed compromise",
            "Cut ingress/egress, preserve snapshots, rebuild clean infra",
            "Full credential/IAM/session rotation; trigger legal notice review",
          ],
        ],
      },
      {
        type: "h2",
        text: "Stakeholder communication, legal triggers, and post-incident hardening",
      },
      {
        type: "p",
        text: "While engineers fight fires, leadership and legal counsel need crisp, honest updates—not speculation. Give stakeholders four facts every update cycle: which exact services were affected or exposed, what impact has been verified from logs versus what remains unknown, which containment and rotation steps are complete, and when the next evidence-backed checkpoint arrives. Involve your designated legal or compliance lead early to evaluate statutory notification windows (such as CERT-In's incident reporting timelines in India, GDPR's 72-hour threshold, or contractual enterprise customer notices) based on verified facts rather than hallway rumors.",
      },
      {
        type: "p",
        text: "After the dust settles, run a blameless post-incident review within a week while memories are fresh. Ask why the vulnerable runtime reached production without fast inventory visibility, why IMDSv2 or strict egress filtering wasn't blocking unexpected outbound metadata or C2 calls, and which log retention limits blinded your timeline. Fixing one CVE keeps you safe from yesterday's exploit; fixing the visibility and egress gaps prepares you for whatever drops next month.",
      },
      {
        type: "h2",
        text: "A compact first-hour RCE pocket reference for on-call engineers",
      },
      {
        type: "p",
        text: "Nobody reads a three-thousand-word article from top to bottom while pager alerts are screaming at two in the morning. Keep these six ordered actions pinned inside your incident runbook so any on-call engineer knows the opening moves without guessing:",
      },
      {
        type: "ol",
        items: [
          "Open an incident log using UTC timestamps and assign one incident lead plus one infrastructure owner before touching production servers.",
          "Cut external ingress and outbound network egress on the suspect worker without blind rebooting, preserving volatile process lists, open sockets, and local scratch files.",
          "Export edge WAF logs, container stdout/stderr, deployment audit history, and cloud IAM events into restricted evidence storage before short retention windows expire.",
          "Rebuild and deploy a clean, patched artifact from a verified commit and lockfile across all production regions, secondary services, and reachable preview hostnames.",
          "Rotate application secrets, signing keys, database passwords, and cloud credentials only after zero unpatched workers remain reachable, then audit IAM users and CI/CD webhooks for persistence.",
          "Verify the restored public surface with targeted functional checks and an authorized baseline web scan while keeping historical forensic review separate from runtime posture.",
        ],
      },
    ],
    related: [
      { label: "Canadian Centre for Cyber Security: responding to compromise", href: "https://www.cyber.gc.ca/en/guidance/what-do-when-your-organization-has-been-compromised-cyber-attack-itsap00009" },
      { label: "NIST SP 800-61 Rev. 3: Incident Response Recommendations", href: "https://csrc.nist.gov/pubs/sp/800/61/r3/final" },
      { label: "CISA Cybersecurity Incident & Vulnerability Response Playbooks", href: "https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks" },
      { label: "UK NCSC Incident Management guidance", href: "https://www.ncsc.gov.uk/collection/incident-management" },
      { label: "Verify a deployed React or Next.js security patch", href: "/blog/verify-react-nextjs-security-patch-production" },
      { label: "Assess your authorized website with MyPentest", href: "/mypentest" },
    ],
  },
];
