import type { Metadata } from "next";
import { Breadcrumbs, SiteShell } from "@/components/site/page-parts";
import { FullReport } from "@/components/email-exposure/full-report";

export const metadata: Metadata = { title: "Your full email exposure report", robots: { index: false, follow: false } };

export default function EmailExposureReportPage() {
  return (
    <SiteShell>
      <div className="relative isolate min-h-[70vh] overflow-hidden bg-[#080e11]">
        <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-50 print:hidden" />
        <div className="relative mx-auto max-w-5xl px-5 pt-24 pb-16 sm:px-8 sm:pt-28 lg:px-10">
          <div className="print:hidden"><Breadcrumbs items={[{ name: "Email Breach Check", path: "/email-breach-check" }, { name: "Full report", path: "/email-breach-check/report" }]} /></div>
          <div className="mt-8"><FullReport /></div>
        </div>
      </div>
    </SiteShell>
  );
}
