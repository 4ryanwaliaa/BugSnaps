import type { Metadata } from "next";
import { Footer } from "@/components/site/footer";
import { MySites } from "@/components/my-sites/my-sites";

export const metadata: Metadata = {
  title: "My websites",
  description: "The websites you keep in your BugSnaps account, their latest security grade and what changed.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <MySites />
      <Footer hardLinks />
    </div>
  );
}
