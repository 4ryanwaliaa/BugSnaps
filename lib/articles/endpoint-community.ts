import type { Post } from "@/lib/blog";

const consoleLink = { label: "Open the EndpointRadar network console", href: "/endpointradar-console/index.html" };
const wifiExample = { label: "Download the fictional Wi-Fi client list (CSV)", href: "/downloads/endpointradar/examples/wifi-clients.csv" };
const captureExample = { label: "Download the two-packet example (PCAP)", href: "/downloads/endpointradar/examples/two-packets.pcap" };
const defaults = { productId: "endpointradar" as const, author: "BugSnaps", published: "2026-12-04", readingMinutes: 1 };

export const endpointCommunityPosts: Post[] = [
  {
    ...defaults,
    slug: "who-is-connected-to-my-wifi",
    updated: "2026-12-16",
    title: "How to see who is connected to your Wi-Fi",
    description: "Count connected phones and laptops from an access point, compare what your computer can see, and try a three-device inventory in EndpointRadar.",
    body: [
      { type: "p", text: "To answer “how many devices are on my Wi-Fi right now?”, start with the connected-client list on an access point you manage. Record the access point and the time you read it. If you have several access points, check which ones the controller includes before adding their totals." },
      { type: "h2", text: "Try a three-device inventory" },
      { type: "ol", items: [
        "Download the fictional Wi-Fi client list below and open it in the EndpointRadar network console.",
        "Find Studio laptop and Test phone. Both have a device type supplied in the file. A third record has an address and no name.",
        "Count all three clients. Report one laptop, one phone, and one unknown device. A missing name is still a valid observation.",
        "Read the observation time. Opening yesterday’s export today still gives you yesterday’s count.",
      ] },
      { type: "h2", text: "Choose a source for your own count" },
      { type: "table", caption: "What each list can tell you", head: ["Source", "What the rows represent"], rows: [
        ["Wireless registration table", "Clients associated with the access point when the list was read."],
        ["DHCP leases", "Addresses the router leased. A client can disconnect before its lease expires."],
        ["Computer neighbor cache", "Addresses the computer learned on that link. A quiet phone can be missing and an older entry can persist."],
        ["Bluetooth observations", "Devices visible to a Bluetooth adapter. A single accessory can appear here while using no Wi-Fi connection."],
      ] },
      { type: "h2", text: "Compare Wi-Fi devices from a Windows PC" },
      { type: "p", text: "In the free Wi-Fi device checker, choose Windows PC to copy a read-only PowerShell command. The clipboard output includes an interface name. Filter for the wireless adapter so that a virtual network or a wired connection does not inflate the count. An empty list means there was no usable record in that cache." },
      { type: "p", text: "For a more complete comparison, import two connected-client lists from the same router. Added and missing rows describe changes between the files. A familiar phone can appear under a new address, and an IP address can pass to another device. Verify unexpected changes using the router and the device together." },
      { type: "h2", text: "Check one change you can explain" },
      { type: "p", text: "With your own phone, compare its Wi-Fi address in network settings with one row in the access point’s list. Switch Wi-Fi off on that phone, allow the access point to refresh, and read the list again. If you still see the record in an exported file, take another export. Keep the two timestamps with your comparison." },
    ],
    related: [{ label: "Compare Wi-Fi devices free in EndpointRadar", href: "/wifi-device-checker" }, wifiExample, {label:"View the tested three-client console screenshot",href:"/downloads/endpointradar/examples/network-console.png"}, consoleLink, { label: "Read a MikroTik client map", href: "/blog/read-a-mikrotik-wifi-client-map" }, { label: "Microsoft documentation on the neighbor cache", href: "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netneighbor?view=windowsserver2025-ps" }],
  },
  {
    ...defaults,
    slug: "read-a-mikrotik-wifi-client-map",
    title: "Read a MikroTik Wi-Fi client map in EndpointRadar",
    description: "Use the RouterOS registration table to check which clients are associated, compare access points, and investigate a count that changes after roaming.",
    body: [
      { type: "p", text: "In RouterOS with the WiFi package, the registration table lists clients connected to the access point. On a router you administer, use a read-only account and open WiFi, then Registration. Note the interface, client address, and time. If your router uses the older Wireless package, open the registration table under Wireless." },
      { type: "h2", text: "Compare the map with the original rows" },
      { type: "p", text: "Use the fictional client CSV below to follow the example. Its access_point column identifies two radios. Its name and type columns contain labels supplied by the example’s inventory owner. A router might give you only the client address and interface. Leave fields blank when you have no evidence for a label." },
      { type: "table", caption: "Expected counts in the example", head: ["Access point", "Clients in the snapshot"], rows: [
        ["Studio AP", "Two, a laptop and a phone."], ["Hall AP", "One, with its type unknown."],
      ] },
      { type: "h2", text: "Resolve a count that jumps between rooms" },
      { type: "p", text: "A phone can roam from the studio to the hall. An export from the studio before the move and an export from the hall afterward can contain the same client. Refresh both access points within one reporting window. Look for the same client address and then compare the observation times. Keep both observations if you are documenting the move." },
      { type: "p", text: "A DHCP hostname or a strong signal can offer context. Confirm a device’s identity from its own Wi-Fi settings or your equipment inventory before assigning a person or department to that row. Use the CSV import when a read-only router connection is unavailable." },
    ],
    related: [wifiExample, consoleLink, { label: "MikroTik WiFi manual and registration table", href: "https://help.mikrotik.com/docs/spaces/ROS/pages/224559120/WiFi" }],
  },
  {
    ...defaults,
    slug: "why-bluetooth-device-names-are-missing",
    title: "Why a Bluetooth device name can be missing",
    description: "Interpret an unnamed Bluetooth observation, check the permission prompt, and tell a device that was paired in the past from one you can see now.",
    body: [
      { type: "p", text: "An empty Bluetooth name means the observing app received no usable name. Keep the observation with the time and the adapter that supplied it. The local name shown by the operating system can come from a previous pairing, while a nearby device can advertise without sharing a name." },
      { type: "h2", text: "Try one accessory you recognize" },
      { type: "ol", items: [
        "Turn on a Bluetooth Low Energy accessory you own. Follow its manufacturer’s instructions to make it discoverable.",
        "Check the computer’s Bluetooth settings. Read whether the accessory is paired and whether it is currently connected. Those describe different states.",
        "In a supported browser, open the EndpointRadar console over HTTPS and use the Bluetooth picker. Choose the accessory yourself. The page receives the device you selected.",
        "If the chooser closes without a selection, the page has no new observation. If it returns a device without a name, keep the row unnamed. Record what the screen actually showed.",
      ] },
      { type: "h2", text: "When a device stays invisible" },
      { type: "p", text: "Check whether Bluetooth is enabled and whether the operating system allows the browser to use it. A Bluetooth Classic headset can appear in system settings while a browser picker for Low Energy devices lists different accessories. A second look in the system settings is a useful fallback when the browser lacks picker support." },
      { type: "p", text: "Suppose your phone is associated with the office Wi-Fi and you see an unnamed Bluetooth device nearby. Proximity alone gives you no way to identify that row as the phone. Keep the records separate and use the access point’s own client list for the Wi-Fi count." },
    ],
    related: [consoleLink, { label: "How the Chrome Bluetooth device chooser works", href: "https://developer.chrome.com/docs/capabilities/bluetooth" }, { label: "Check who is connected to your Wi-Fi", href: "/blog/who-is-connected-to-my-wifi" }],
  },
  {
    ...defaults,
    slug: "inspect-a-saved-wireshark-capture",
    title: "Inspect a saved Wireshark capture in EndpointRadar",
    description: "Follow two synthetic UDP packets through a local capture summary and cross-check packet count, byte count, and direction in Wireshark.",
    body: [
      { type: "p", text: "The example capture below has exactly two Ethernet frames. It was created from fictional addresses and carries no user traffic. Download the PCAP, open the network console, and select the file for local analysis. You can reproduce the comparison without starting a live capture." },
      { type: "h2", text: "Check these three numbers first" },
      { type: "table", caption: "Expected results for two-packets.pcap", head: ["Measurement", "Expected value"], rows: [
        ["Packets", "2 IPv4 packets carrying UDP."],
        ["Captured frame bytes", "120 bytes, from two 60-byte Ethernet frames."],
        ["Elapsed time", "1 second between the first and last packet."],
      ] },
      { type: "p", text: "The first frame travels from 192.0.2.10 to 192.0.2.20. The second travels back. A summary that groups by direction can show two entries. A summary that groups both directions into a conversation can show one. Both can describe the same two frames." },
      { type: "p", text: "A PCAPNG copy of the same exchange is available below. Open both files to compare the totals. Each contains the same two 60-byte frames and timestamps, even though the formats use different headers." },
      { type: "h2", text: "Compare with Wireshark" },
      { type: "ol", items: [
        "Open the same file in Wireshark and clear any display filter.",
        "Choose Statistics, then Capture File Properties. Check the captured packet count and byte total.",
        "The file on disk is 176 bytes. The extra 56 bytes are the PCAP file header and two packet record headers. Compare captured frame bytes across tools.",
        "For a real capture, also record the interface and capture window when available. Traffic on another network segment can be absent from the file.",
      ] },
    ],
    related: [captureExample, { label: "Download the same two packets in PCAPNG format", href: "/downloads/endpointradar/examples/two-packets.pcapng" }, consoleLink, { label: "Wireshark Capture File Properties", href: "https://www.wireshark.org/docs/wsug_html_chunked/ChStatSummary.html" }],
  },
  {
    ...defaults,
    slug: "recover-an-offline-endpointradar-collector",
    title: "Recover an Offline EndpointRadar Collector & Office Setup",
    description: "Organize enrolled computers by office, trace a missing Windows report from capture to receipt, and verify that scheduled reporting resumes.",
    body: [
      { type: "p", text: "Give each office a named workspace and each reporting computer a recognizable inventory label. An enrolled computer is the machine sending reports. A phone observed by that computer has a different role. Keep the enrollment list separate from the office’s Wi-Fi inventory." },
      { type: "h2", text: "Establish the first successful report" },
      { type: "ol", items: [
        "Open the managed workspace with a verified account and select the intended office. Enroll a computer under its inventory label.",
        "For the Windows reporting helper, follow the published installation instructions on that computer. Enter its one-time secret in the installer’s hidden prompt.",
        "Record the first accepted report and the planned reporting interval. Keep the capture time and the time the service received it.",
        "Wait for the next scheduled report, then repeat after restarting and signing back in. A manual report confirms only the manual path.",
      ] },
      { type: "h2", text: "Follow the report from the endpoint to the office view" },
      { type: "table", caption: "Checks for a missing report", head: ["Observation", "Next check"], rows: [
        ["No new local report", "Confirm the computer is awake, the installing account is signed in, and the EndpointRadar Agent scheduled task ran. Check its last result and the scanner path."],
        ["Local report exists, receipt is old", "Check network access, device enrollment status, and the local helper’s pending or rejected report. Compare the system clock with the capture time."],
        ["Manual report arrives", "Leave the machine in its normal operating state and verify the next scheduled receipt. Record its actual capture time."],
      ] },
      { type: "p", text: "For example, a saved report captured at 09:00 and received at 09:35 shows that delivery resumed at 09:35. To establish that collection also resumed, look for a later capture. Keep the original alert and the follow-up times together for the next person reviewing that office." },
    ],
    related: [{ label: "Open the managed workspace", href: "/endpointradar/managed" }, { label: "Windows reporting helper instructions", href: "/downloads/endpointradar/README.txt" }, { label: "Calculate EDR coverage from device inventory", href: "/blog/calculate-edr-coverage-from-device-inventory" }],
  },
];
