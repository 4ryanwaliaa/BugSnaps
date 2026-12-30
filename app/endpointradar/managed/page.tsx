import { SiteShell, PageHeader } from "@/components/site/page-parts";
import type { Metadata } from "next";
import ManagedWorkspace from "./workspace";
import { visitorRegion } from "@/lib/region";

export const metadata: Metadata = { title: "EndpointRadar managed workspace", robots: { index: false, follow: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) {
  const configured = process.env.ENDPOINTRADAR_DATABASE_LOCKED === "true" || (process.env.NODE_ENV !== "production" && process.env.ENDPOINTRADAR_ALLOW_EMULATOR === "true");
  if (!configured) return (
    <SiteShell>
      <PageHeader
        tone="mint"
        crumbs={[{ name: "EndpointRadar", path: "/endpointradar" }, { name: "Managed workspace", path: "/endpointradar/managed" }]}
        title="Managed workspace is unavailable"
        lead="Device enrollment and client accounts are unavailable until server setup is complete. You can still review saved device reports in your browser."
      >
        <a href="/endpointradar/app" className="site-button site-button-primary min-h-12 px-5">Open local workspace</a>
      </PageHeader>
    </SiteShell>
  );
  return <ManagedWorkspace region={await visitorRegion((await searchParams).region)} />;
}
