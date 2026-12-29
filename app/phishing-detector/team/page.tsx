import type { Metadata } from "next";
import { PageHeader, SiteShell } from "@/components/site/page-parts";
import { PhishLensTeam } from "@/components/phishing-detector/team";
import { visitorRegion } from "@/lib/region";

export const metadata: Metadata = { title: "Team review inbox | PhishLens", robots: { index: false, follow: false } };
export default async function TeamPage({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) { return <SiteShell><PageHeader tone="violet" crumbs={[{ name: "PhishLens", path: "/phishing-detector" }, { name: "Team inbox", path: "/phishing-detector/team" }]} title="Team review inbox" lead="Report suspicious messages, record a decision and spot repeated senders or domains. Team members can read submitted content, so leave out passwords and one-time codes." /><PhishLensTeam region={await visitorRegion((await searchParams).region)} /></SiteShell>; }
