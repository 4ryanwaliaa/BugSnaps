import type { Post } from "@/lib/blog";

export const inventoryAndNetworkPosts: Post[] = [
  {
    slug: "compare-regional-network-test-results",
    title: "How to read global vantage point network test results",
    description: "Compare DNS, connection and HTTP results from each location. A three-location example shows how to narrow down a regional timeout.",
    published: "2026-12-04",
    author: "BugSnaps",
    readingMinutes: 2,
    body: [
      { type: "p", text: "Compare the same request from each vantage point and record the first stage where the results differ. A regional timeout tells you which path needs investigation, but the timeout alone cannot identify the cause." },
      { type: "h2", text: "Three observations from one test window" },
      { type: "p", text: "Suppose a service owner checks the same public status page from three approved locations within one minute. Each uses IPv4 and the same timeout. Edge A and Edge B are labels for the addresses returned by DNS in this fictional example." },
      { type: "table", caption: "Example observations for the same status page", head: ["Source", "DNS result", "Connection and HTTP result"], rows: [
        ["Mumbai office", "Edge A", "Connected and returned HTTP 200"],
        ["Frankfurt cloud region", "Edge B", "Connection timed out before HTTP"],
        ["Frankfurt office", "Edge B", "Connected and returned HTTP 200"],
      ] },
      { type: "h2", text: "What should the incident ticket say?" },
      { type: "p", text: "Record that the Frankfurt cloud source timed out reaching Edge B during the observed window. The office in the same city reached the same address. A country-wide outage would be too broad a conclusion. HTTP 200 only confirms that the status page responded on the two successful paths." },
      { type: "p", text: "Repeat the observation from both Frankfurt sources and attach UTC timestamps, source networks and destination addresses. Ask the edge owner whether connection logs show either attempt. If evidence ends before HTTP, keep the application response field empty so a later reviewer can distinguish a missing response from an HTTP error." },
    ],
    related: [{ label: "Choose network vantage points", href: "/guides/pentest-network-vantage-points" }],
  },
  {
    productId: "endpointradar",
    slug: "calculate-edr-coverage-from-device-inventory",
    title: "How to calculate EDR coverage from device inventory",
    description: "Divide active devices with a healthy sensor by all devices requiring EDR. See how stale sensors and duplicate registrations change the result.",
    published: "2026-12-04",
    updated: "2026-12-16",
    author: "BugSnaps",
    readingMinutes: 2,
    body: [
      { type: "p", text: "Start with the active devices that require endpoint protection. Match each device to a current, healthy EDR sensor, then divide the number of matched devices by the number in scope." },
      { type: "h2", text: "How to match the two exports" },
      { type: "p", text: "Take the EDR and asset exports at the same cutoff. Group duplicate registrations under each stable device ID and keep the newest corroborated record. Check for both enrollment and recent sensor health before counting an asset as covered. Record approved exclusions and attach an owner to every unmatched active asset." },
      { type: "h2", text: "Why 100 console records can mean 92% coverage" },
      { type: "p", text: "Suppose your asset owner confirms 100 active laptops. Your EDR export also has 100 rows. After matching stable device identifiers, you find the following fictional breakdown." },
      { type: "table", caption: "Reconciliation at a single reporting cutoff", head: ["Console rows", "Finding", "Contribution to covered laptops"], rows: [
        ["92", "Distinct active laptops with healthy sensors checking in within the agreed window", "92"],
        ["4", "Old registrations from laptops already matched after a rebuild", "0"],
        ["3", "Retired laptops confirmed by the asset owner", "0"],
        ["1", "Active laptop with a stale sensor", "0"],
      ] },
      { type: "p", text: "Coverage under this definition is 92 of 100 laptops. Of the eight requiring follow-up, one has a known stale sensor and seven have no matched registration. Counting the export rows alone would hide both problems." },
      { type: "h2", text: "Resolve the eight exceptions" },
      { type: "p", text: "Give the stale record to endpoint operations with its last check-in time. Ask the asset owner to verify the seven unmatched devices against management records. A reused hostname needs a second identifier before you merge records. Keep unresolved devices in the denominator while their status is investigated." },
      { type: "p", text: "Save the reporting cutoff, eligibility rule, health window and exception owner with the result. Software inventory can help confirm what was installed on a device, while the sensor health record shows whether it reported successfully during the review window." },
    ],
    related: [
      { label: "Compare enrollment IDs free in EndpointRadar", href: "/endpointradar#enrollment" },
      { label: "Windows device inventory reconciliation", href: "/guides/windows-device-inventory-reconciliation" },
      { label: "Windows software inventory review", href: "/guides/windows-software-inventory-review" },
    ],
  },
];
