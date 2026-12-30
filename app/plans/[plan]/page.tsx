import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, SiteShell } from "@/components/site/page-parts";
import { SuiteCheckout } from "@/components/plans/suite-checkout";
import type { SuiteId } from "@/lib/mypentest/types";
import { SUITE_PLANS } from "@/lib/plans";
import { visitorRegion } from "@/lib/region";

type Props = { params: Promise<{ plan: string }>; searchParams: Promise<{ region?: string | string[] }> };

const find = (id: string) => (Object.hasOwn(SUITE_PLANS, id) ? SUITE_PLANS[id as SuiteId] : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = find((await params).plan);
  return { title: plan ? `${plan.name} checkout` : "Plan not found", robots: { index: false, follow: false } };
}

export default async function SuitePage({ params, searchParams }: Props) {
  const plan = find((await params).plan);
  if (!plan) notFound();
  return (
    <SiteShell>
      <PageHeader crumbs={[{ name: "Pricing", path: "/pricing" }, { name: plan.name, path: plan.href }]} title={plan.name} lead={plan.lead} />
      <SuiteCheckout suite={plan.id} region={await visitorRegion((await searchParams).region)} />
    </SiteShell>
  );
}
