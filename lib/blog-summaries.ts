/**
 * The "In short" box at the top of an article: what it says, in two or three
 * plain sentences. Incident articles carry a `breachSummary` instead.
 *
 * Every published post needs one or the other. scripts/check-page-summaries.cjs
 * fails if a post has neither.
 */
export const BLOG_SUMMARIES: Record<string, string> = {
  "who-is-connected-to-my-wifi":
    "Your router’s app is the only place that lists every device on your Wi-Fi. A PC or phone shows some of them. Match each entry to something you own, and if one is left over, change the Wi-Fi password: that disconnects everything until it has the new one.",
  "read-a-mikrotik-wifi-client-map":
    "In RouterOS, the registration table lists the devices connected to each access point. Read it with a read-only account and note the interface, address and time. A phone that moves between rooms can change the count, so check for that before you look for a new device.",
  "why-bluetooth-device-names-are-missing":
    "A blank Bluetooth name means the app received no usable name. It does not mean the device is hiding. Check whether it is paired, whether it is sending a signal right now, and whether your browser has permission to see it.",
  "inspect-a-saved-wireshark-capture":
    "Open a small sample capture with two packets, read the packet count, byte count and direction in your browser, then check the same numbers in Wireshark. The file is bigger than the packets inside it because it also holds headers.",
  "recover-an-offline-endpointradar-collector":
    "When a PC stops reporting, follow the report in order: was it captured, was it sent, was it received? Compare the capture time with the received time, then confirm that the next report arrives.",
  "compare-regional-network-test-results":
    "Send the same request from each location at about the same time and note the first step where the results differ: DNS, connection or HTTP. A timeout in one region shows which path to look at. It does not tell you the cause.",
  "calculate-edr-coverage-from-device-inventory":
    "EDR coverage is the number of active devices with a healthy sensor, divided by all active devices that need one. Remove duplicate and stale records first: 100 rows in a console can still mean 92% coverage.",
  "browser-extension-security-assessment":
    "Before you approve an extension, compare what that exact version can access with the job it is meant to do. Look at its required, optional and site permissions, then write down who approved it and when to look again.",
  "reconcile-windows-software-inventories":
    "Match the same device, product and install type before you compare versions. A missing row can mean the app was removed, was collected under another user, or has not reached the list yet.",
  "secure-cookie-attributes-and-http-security-headers":
    "Give session cookies Secure, HttpOnly and SameSite, use the __Host- prefix where you can, and leave out Domain so subdomains can’t share them. Then check the headers at login, while signed in and at logout.",
  "microsoft-smartscreen-exe-warnings-and-code-signing":
    "A valid signature does not stop the SmartScreen warning by itself, because a new file or certificate has no reputation yet. Keep the same signing identity, sign every file, and test your installer the way a customer would download it.",
  "penetration-testing-roi-and-vapt-budget-guide":
    "Build the case on numbers your own company has, not on average breach costs. Compare automated checks, open-source scanners and manual testing side by side, and ask what makes each quote go up or down.",
  "windows-security-posture-checklist":
    "Check five things on every Windows PC: antivirus, firewall, updates, open ports and installed software. Write down the device and the date, fix what is wrong, then scan again to show the fix worked.",
  "endpoint-posture-scanner-vs-edr":
    "A posture scanner tells you whether the locks are in place at one moment. EDR watches what programs do and can react to an attack. They answer different questions, so having one does not replace the other.",
  "username-search-digital-footprint-review":
    "Search your old usernames, confirm which profiles are really yours, then close or clean up the ones you no longer need. The same name on two sites does not prove that one person owns both.",
  "vulnerability-assessment-vs-penetration-testing":
    "A vulnerability assessment is a broad, mostly automated list of possible weaknesses. A penetration test goes deeper to prove which ones can really be used. Ask a vendor which of the two you are paying for.",
  "penetration-testing-for-startups":
    "Startups usually need a first pentest when a large customer, an audit or sensitive data calls for one. Test the app and API that hold customer data first, clear the easy findings yourself, and have test accounts ready before day one.",
  "what-automated-penetration-testing-finds":
    "Automated testing is reliable for problems that look the same everywhere, such as missing headers and exposed files. It finds access-control bugs only if you give it test accounts. Flaws in your business rules still need a person.",
  "why-penetration-testing-is-needed":
    "Unit tests, code scanners and firewalls each check one part. A penetration test checks the running app the way an attacker would, and finds the paths between the parts that the other tools miss.",
  "penetration-testing-roi-business-case":
    "Compare the expected loss a test can reduce with its full cost, including the staff time spent sorting results. Use your own numbers, show a low, a break-even and a high case, and don’t count the same sales deal twice.",
  "continuous-vs-annual-penetration-testing":
    "A yearly test says little about code you ship the week after it. Check important releases automatically, keep the yearly manual test for depth and audits, and retest fixes as soon as they are ready.",
  "penetration-testing-for-soc-2-compliance":
    "The SOC 2 criteria do not order a penetration test by name, but it is common evidence for CC4.1 and CC7.1. Run it inside your Type II window and keep the scope, report, fixes and retest together.",
  "penetration-testing-for-iso-27001":
    "ISO/IEC 27001:2022 does not order a penetration test by name. Testing is a common way to show that controls A.8.8 and A.8.29 work, as long as your scope, risk register, fixes and retests tell the same story.",
  "penetration-testing-for-hipaa-hitech":
    "The HIPAA Security Rule asks for regular technical evaluation without naming penetration tests. Test who can see whose records, always use made-up patient data, and keep the fixes and retest as evidence.",
  "penetration-testing-for-pci-dss-v4":
    "PCI DSS v4.0 requirement 11.4 asks for internal and external penetration tests, retests of what you fixed, and segmentation tests if you rely on network separation. Quarterly ASV scans alone do not meet it.",
  "penetration-testing-vs-bug-bounties":
    "A pentest gives you an agreed scope, a known cost and a record of what was covered. A bug bounty pays for whatever people happen to find. Start with testing and a disclosure policy, and add a bounty when you can handle the reports.",
  "how-to-present-pentest-findings-to-executives":
    "Leaders need to know who could do what, to which data, and what it takes to fix. Group repeated findings under one cause, lead with real impact instead of CVSS counts, and report back after the retest.",
  "why-bugsnaps-mypentest-is-better":
    "MyPentest compares responses before it reports a bug, asks you to prove you control the domain, and lists what it could not check. It does not replace a person testing your business rules.",
  "zero-false-positives-automated-pentesting":
    "Many false alarms come from trusting a single response. Sending a control request and comparing the two removes a lot of that noise. No automated tool gets every answer right, so check the evidence before you write a patch.",
  "hosted-pentesting-vs-complex-scanner-setups":
    "Self-hosted scanners can be free to license but take time to set up and keep running. A hosted scanner starts faster and gives you a report to share. A local tool is still the better pick for some jobs, and many teams use both.",
  "no-api-keys-no-hallucinations-security-testing":
    "An AI agent can give a different answer on each run and charges for every token. Fixed rules give the same result for the same input, so you can retest a fix. AI is still useful beside the scanner, for example to help explain or fix a finding.",
  "dns-verification-safe-ethical-pentesting":
    "A scanner that tests any address you type can be pointed at other people’s sites. A DNS TXT record shows that you control the domain before active checks start, and it sets the limit the scan must stay inside.",
  "transparent-pricing-vs-enterprise-scanner-lock-in":
    "Yearly scanner contracts can hide the price behind a sales call and let unused scans expire. Public prices and pay-once packs suit teams that test around releases. Read the limits and refund terms either way.",
  "actionable-remediation-developer-ready-fixes":
    "A useful finding shows the exact request, the response, how sure the tool is, how serious it is and how to fix it in your stack. Without that, developers spend their time reproducing the bug instead of fixing it.",
  "reconnaissance-meets-penetration-testing":
    "You can’t test a website you have forgotten about. List your public domains and subdomains first, remove DNS records that point to nothing, then test the ones you own.",
  "authenticated-web-pentesting-made-simple":
    "A scan that never signs in only sees your front door. Use made-up accounts on staging, confirm that the session stays alive, and read the coverage section: a skipped login is not a pass.",
  "hybrid-security-automated-speed-expert-depth":
    "Use automated scans for the repeatable checks at every release, and people for business rules, chained attacks and high-risk changes. Clearing the basic findings first lets the manual test go deeper.",
  "pentesting-saas-applications-checklist":
    "Create two test customers and check that neither can read, change or export the other’s data. Then test invitations, role changes, API tokens, background exports and search, where the separation often breaks.",
  "pentesting-fintech-payment-gateways-guide":
    "Never trust an amount, currency or payment status sent by the browser. Test webhook signatures and repeats, send requests at the same moment to look for double spending, and record money in a ledger you only add to.",
  "pentesting-ecommerce-stores-checkout-flows":
    "Work out prices, discounts and shipping on the server, and lock the cart when payment starts. Test coupon stacking, guest order links, skipped steps and refunds, which general scanners usually miss.",
  "devsecops-pipeline-penetration-testing":
    "Run fast code, dependency and secret checks on every pull request, and slower tests of the running app on staging. Start with warnings, block only on checks you trust, and never read a crashed scan as a pass.",
  "vulnerability-disclosure-policy-vdp-guide":
    "A vulnerability disclosure policy tells people what they may look at, how to report a problem, and that honest research is welcome. Publish a security.txt file and decide who answers reports before the first one arrives.",
  "zero-trust-web-application-architecture":
    "Zero Trust means checking every request, even one from inside your network. Put admin tools behind an identity-aware proxy, block direct access to the server behind it, use short-lived credentials, and test the limits from outside.",
  "preparing-for-your-first-penetration-test":
    "Agree the scope in writing, choose staging or production, create test accounts for every role, and fix the easy findings first. Send everything 48 hours early so that day one goes to testing.",
  "post-pentest-remediation-and-retesting-workflow":
    "Sort findings by real impact, fix the cause instead of the one page in the report, and check similar pages. Add a test that would catch it again, then keep the retest result as proof.",
  "mypentest-december-2026-update":
    "MyPentest now ranks findings by what to fix first, reads reports from other tools in your browser, checks package files, compares two scans and says plainly when a check could not finish.",
  "which-security-finding-to-fix-first":
    "Start with problems that attackers already use and that anyone can reach without signing in. Then look at how serious they are and what the page protects. A severity score alone gives you the wrong order.",
  "read-sarif-zap-sbom-reports-in-browser":
    "You can open SARIF, ZAP and SBOM files in your browser and turn them into one sorted list. The file is read on your own computer, so the report never has to be uploaded to anyone.",
  "check-package-lock-for-known-vulnerabilities":
    "Your lock file lists the exact version of every package you installed, including the ones you never chose yourself. Check those versions against a public list of known flaws, then update the ones your site really uses.",
  "prove-a-vulnerability-is-fixed":
    "A problem that is missing from the second scan is only fixed if the same check ran again on the same page. Repeat the original request, keep both results, and add a test that would catch it next time.",
  "partial-security-scan-result-meaning":
    "Partial means that some checks could not finish, so the empty parts of the report are unknown, not safe. Read which pages and checks were left out, fix the cause, and scan again.",
  "verify-website-ownership-file-or-dns":
    "A file is quickest when you can upload to the site. A DNS record is better when a host or website builder controls the files. Both prove control, and neither gives the scanner access to your server.",
  "strix-zap-nuclei-or-mypentest":
    "Choose Strix if you want an AI agent and can run it yourself, ZAP for hands-on testing, Nuclei for fast template checks, and MyPentest if you want a hosted scan with nothing to install.",
  "mypentest-plans-free-pay-once-monthly":
    "Start free and see how many serious problems are found. Pay once if you need one full report, or take the monthly plan if you release often. This post shows what each plan includes and when you can skip paying.",
  "why-small-business-websites-get-attacked":
    "Most attacks start with automated searches for a known weakness, not with a company name. A small shop running old software is found the same way as a large one, and usually has fewer people to notice.",
  "website-security-checklist-2027":
    "Several dates in 2027 can break or weaken a website: shorter certificates from March, PHP and Node versions that stop getting fixes, and new privacy duties. This list says what to check and by when.",
  "mypentest-benchmark-48-web-flaws":
    "MyPentest found 14 of 24 planted flaws on websites it had never seen, and stayed silent about all 24 once they were repaired. The post shows all four scores, what the scanner missed, and the faults that the first run helped us fix.",
};
