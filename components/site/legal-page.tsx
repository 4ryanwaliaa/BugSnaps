import { PageHeader, SiteShell } from "@/components/site/page-parts";
import type { ReactNode } from "react";

export function LegalPage({
  title,
  path,
  crumb = title,
  updated,
  summary,
  children,
}: {
  title: string;
  path: string;
  /** The name in the breadcrumb, when it is shorter than the title. */
  crumb?: string;
  updated: string;
  /** What the page covers. The text below it is what counts. */
  summary: string;
  children: ReactNode;
}) {
  return (
    <SiteShell>
      <PageHeader crumbs={[{ name: crumb, path }]} title={title} lead={summary}>
        <p className="text-[15px] font-semibold">Last updated: {updated}</p>
      </PageHeader>
      <div className="paper">
        <div className="mx-auto w-full max-w-3xl space-y-8 px-6 py-16 text-[16px] leading-relaxed text-muted sm:py-24 lg:px-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </SiteShell>
  );
}
