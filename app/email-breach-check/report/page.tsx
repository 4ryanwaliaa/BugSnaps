import type { Metadata } from "next";
import { SiteShell, PageHeader, ToolStage } from "@/components/site/page-parts";
import { FullReport } from "@/components/email-exposure/full-report";

export const metadata: Metadata = { title: "Your full email exposure report", robots: { index: false, follow: false } };

export default function EmailExposureReportPage() {
  return (
    <SiteShell>
      <div className="print:hidden">
        <PageHeader
          tone="pink"
          crumbs={[{ name: "Email Breach Check", path: "/email-breach-check" }, { name: "Full report", path: "/email-breach-check/report" }]}
          title="Your full breach report"
        />
      </div>
      <ToolStage tone="pink" className="min-h-[50vh]"><FullReport /></ToolStage>
    </SiteShell>
  );
}
