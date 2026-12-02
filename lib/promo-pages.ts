import type { ToolProductId } from "@/lib/plans";
import { ENDPOINTRADAR_PROMO_PAGES } from "@/lib/promo-clusters/endpointradar";
import { MYPENTEST_PROMO_PAGES } from "@/lib/promo-clusters/mypentest";
import { MYRECON_PROMO_PAGES } from "@/lib/promo-clusters/myrecon";
import { PHISHLENS_PROMO_PAGES } from "@/lib/promo-clusters/phishlens";
import type { PromoPage } from "@/lib/promo-clusters/types";

export type {
  PromoCheckItem,
  PromoFaqItem,
  PromoGuideLink,
  PromoPage,
  PromoTopicCategory,
  PromoWorkflowStep,
} from "@/lib/promo-clusters/types";

export type PromoProductId = ToolProductId;

export const PROMO_HUB_PATH = "/solutions";

export const EXISTING_STATIC_SOLUTION_SLUGS = [
  "saas-penetration-testing",
  "fintech-penetration-testing",
  "startup-penetration-testing",
  "soc2-penetration-testing",
  "api-penetration-testing",
] as const;

export interface StaticSolutionLink {
  slug: string;
  path: string;
  title: string;
  summary: string;
  productId: ToolProductId;
}

export const EXISTING_STATIC_SOLUTIONS: StaticSolutionLink[] = [
  {
    slug: "saas-penetration-testing",
    path: "/solutions/saas-penetration-testing",
    title: "SaaS Penetration Testing & Tenant Isolation",
    summary:
      "Assess multi-tenant user boundaries, role permissions, BOLA/IDOR, and session lifecycles across SaaS applications.",
    productId: "mypentest",
  },
  {
    slug: "fintech-penetration-testing",
    path: "/solutions/fintech-penetration-testing",
    title: "Fintech & Payment API Penetration Testing",
    summary:
      "Scope fintech and payment API testing around transaction integrity, webhook verification, and sandbox concurrency.",
    productId: "mypentest",
  },
  {
    slug: "startup-penetration-testing",
    path: "/solutions/startup-penetration-testing",
    title: "Startup Penetration Testing in India",
    summary:
      "Start with a free automated web security scan or scope expert penetration testing around your startup launch and vendor security questionnaires.",
    productId: "mypentest",
  },
  {
    slug: "soc2-penetration-testing",
    path: "/solutions/soc2-penetration-testing",
    title: "SOC 2 Penetration Testing Scope & Reports",
    summary:
      "Plan expert-led penetration testing scope, documented methodology, and remediation retesting for SOC 2 security reviews.",
    productId: "mypentest",
  },
  {
    slug: "api-penetration-testing",
    path: "/solutions/api-penetration-testing",
    title: "API Penetration Testing: REST & GraphQL",
    summary:
      "Combine MyPentest discovered-surface API checks with separately scoped expert authorization and business-logic testing.",
    productId: "mypentest",
  },
];

export const PROMO_PAGES: PromoPage[] = [
  ...MYPENTEST_PROMO_PAGES,
  ...PHISHLENS_PROMO_PAGES,
  ...ENDPOINTRADAR_PROMO_PAGES,
  ...MYRECON_PROMO_PAGES,
];

const staticSlugSet = new Set<string>(EXISTING_STATIC_SOLUTION_SLUGS);
const promoBySlug = new Map<string, PromoPage>();

for (const page of PROMO_PAGES) {
  if (staticSlugSet.has(page.slug)) {
    throw new Error(`Promo slug "${page.slug}" collides with a static /solutions/* route`);
  }
  if (promoBySlug.has(page.slug)) {
    throw new Error(`Duplicate promo slug "${page.slug}"`);
  }
  promoBySlug.set(page.slug, page);
}

export function promoPath(slug: string): string {
  return `${PROMO_HUB_PATH}/${slug}`;
}

export function getPromoPage(slug: string): PromoPage | undefined {
  return promoBySlug.get(slug);
}

export function getPromoPagesByProduct(productId: ToolProductId): PromoPage[] {
  return PROMO_PAGES.filter((page) => page.productId === productId);
}
