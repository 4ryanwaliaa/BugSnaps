import type { ToolProductId } from "@/lib/plans";

export type PromoTopicCategory =
  | "Industries"
  | "Workflows & Threats"
  | "Tech Stacks"
  | "Compliance & Audit Readiness"
  | "Team Roles"
  | "Deployment & Regional";

export interface PromoCheckItem {
  title: string;
  detail: string;
  signal: string;
}

export interface PromoWorkflowStep {
  title: string;
  detail: string;
}

export interface PromoFaqItem {
  question: string;
  answer: string;
}

export interface PromoGuideLink {
  label: string;
  href: string;
}

export interface PromoPage {
  slug: string;
  productId: ToolProductId;
  category: PromoTopicCategory;
  breadcrumbLabel: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  updated: string;
  overview: {
    heading: string;
    summary: string;
    context: string;
  };
  keyChecks: PromoCheckItem[];
  workflowSteps: PromoWorkflowStep[];
  remediationAndLimits: {
    heading: string;
    remediation: string;
    scopeLimit: string;
  };
  faqs: PromoFaqItem[];
  relatedSlugs: [string, string, string];
  guideLinks?: PromoGuideLink[];
}
