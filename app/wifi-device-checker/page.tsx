import Link from "@/components/site/content-link";
import { JsonLd, SiteShell, PageHeader, ToolStage } from "@/components/site/page-parts";
import { PageSummary } from "@/components/site/page-summary";
import { FilmFeature } from "@/components/site/tool-films";
import { absoluteUrl, faqJsonLd, ORG_ID, pageMetadata } from "@/lib/site";
import { Checker } from "./checker";
import "@/components/home/suite.css";
import "@/app/endpointradar/endpoint.css";
import "./wifi.css";

const path = "/wifi-device-checker";
const description =
  "See which devices appear on your Wi-Fi router. Compare client lists or review a Windows PC network snapshot in your browser for free, without an account.";
export const metadata = pageMetadata({
  path,
  title: "Who Is on My Wi-Fi? Free Online Device Checker",
  description,
});
const faqs = [
  {
    question: "How do I check how many devices are connected to my Wi-Fi?",
    answer:
      "Open your router’s app or settings page and count the devices marked active or online. Check the guest network as well. Then match each one to something you own. The same phone can be listed twice, because phones can use a private address and old entries can stay for a while.",
  },
  {
    question: "Can I see who is on my Wi-Fi from my phone?",
    answer:
      "Yes, through your router’s app, or by opening the router’s address in the phone’s browser. A phone does not list other devices in its own settings. If your router can export or copy its list, you can paste it here on a phone too.",
  },
  {
    question: "How do I see who is connected to my Wi-Fi right now?",
    answer:
      "Open your router’s app and look for active wireless clients. Check the main and guest networks separately. Some routers also list wired devices or old leases. Refresh the list before exporting it. This page reviews the snapshot you provide and cannot directly read your router or keep watching your network.",
  },
  {
    question: "Why does Windows show fewer devices than my router?",
    answer:
      "Your PC keeps a cache of network addresses it has learned. A sleeping phone or an isolated guest device may never appear there. Stale means Windows has an older record. Reachable means it recently had evidence of connectivity. Use the router to confirm the current connection.",
  },
  {
    question: "Does an unfamiliar MAC address mean a stranger joined?",
    answer:
      "A device name can be blank, and a phone can use a private Wi-Fi address. Compare the address shown in the phone’s settings for this network with the router entry. Check shared equipment such as printers, TVs and smart speakers before treating an unfamiliar entry as a concern. Device records alone cannot identify a person.",
  },
  {
    question: "Can I use the checker without installing software?",
    answer:
      "Yes. On Windows, macOS or Linux, open this page and use a router export. If your router lacks export, copy a table with headers or make a CSV using the sample. Each list supports up to 10,000 data rows, 64 columns and a 2 MiB file. Repeated addresses collapse to one entry.",
  },
  {
    question: "Where does my device list go?",
    answer:
      "The checker reads the file or pasted text in this tab. It sends no device list to BugSnaps and saves no list in browser storage. Clear the lists when you finish. Files and clipboard contents on your computer remain under your control.",
  },
];
export default function WifiPage() {
  return (
    <SiteShell className="wifi-main">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "EndpointRadar Wi-Fi Device Checker",
          url: absoluteUrl(path),
          description,
          applicationCategory: "SecurityApplication",
          operatingSystem: "Windows, macOS, Linux",
          publisher: { "@id": ORG_ID },
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader
        tone="mint"
        crumbs={[{ name: "EndpointRadar", path: "/endpointradar" }, { name: "Wi-Fi device checker", path }]}
        title="Who’s on my Wi-Fi?"
        lead="Review a router list or your PC’s cached devices. Compare two snapshots to find new addresses. No sign-in or upload."
      />
      <ToolStage tone="mint">
        <Checker />
        <p className="mt-5 text-sm leading-relaxed text-slate-400">
          Only use networks you own or administer. Never paste passwords or router backups. For current
          connections, check your router’s live client list.
        </p>
      </ToolStage>
      <div className="paper"><div className="mx-auto w-[min(90%,860px)] py-16 sm:py-24">
        <FilmFeature film="er3" placement="wifi_checker" title="See how comparing two lists works">
          <p>Save your router&apos;s device list today and again next week. This 26-second film shows how the checker points at what is new. A new device is not always a stranger: it might be your new speaker.</p>
        </FilmFeature>
        <PageSummary className="mt-16">
          Your router has the full list of devices on your Wi-Fi. Paste that list here, or a list from your Windows PC, and this page counts the devices and shows what is new since last time. It is free, needs no account and sends nothing to us. It cannot look inside your router by itself or tell you who is holding a device.
        </PageSummary>
        <section className="wifi-faq">
          <h2>How to check who is on your Wi-Fi</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5">
            <li>Open your router’s app and find the page called Devices, Connected devices or Clients.</li>
            <li>Export or copy the list and paste it above. No export? Choose Windows PC and run the one line shown.</li>
            <li>Match each entry to something you own. Save the list, and compare it with a new one next week.</li>
          </ol>
          <p>
            Found one you don’t know? The <Link href="/blog/who-is-connected-to-my-wifi">guide to checking who is connected to your Wi-Fi</Link> covers
            the router, PC and phone steps, and how to remove a device.
          </p>
          <h2 className="mt-12">Reading your Wi-Fi device list</h2>
          {faqs.map((f) => (
            <div key={f.question}>
              <h3>{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}
          <p>
            See{" "}
            <a href="https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netneighbor">
              Microsoft’s Get-NetNeighbor reference
            </a>{" "}
            for cache states. For a network map, import the same CSV into the{" "}
            <a href="/endpointradar-console/index.html">network console</a>. For Windows security checks, explore{" "}
            <Link href="/endpointradar">EndpointRadar EDR</Link>.
          </p>
        </section>
      </div></div>
    </SiteShell>
  );
}
