import type { Metadata } from "next";
import { SecurityToolPage } from "@/components/security-check/tool-page";
import { pageMetadata } from "@/lib/site";
import { toolPage } from "@/lib/security-check-pages";

const page = toolPage("/free-website-security-check");

export const metadata: Metadata = pageMetadata({ title: page.title, description: page.description, path: page.path });

export default function Page() {
  return <SecurityToolPage page={page} />;
}
