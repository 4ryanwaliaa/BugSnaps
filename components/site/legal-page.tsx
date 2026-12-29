
import { SketchUnderline } from "@/components/ui/sketch-underline";
import Link from "@/components/site/content-link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import type { ReactNode } from "react";

export function LegalPage({
  title,
  updated,
  summary,
  children,
}: {
  title: string;
  updated: string;
  /** What the page covers. The text below it is what counts. */
  summary: string;
  children: ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-3xl px-6 pt-36 pb-24 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight">{title}</h1>
              <SketchUnderline className="mt-3 h-8 w-48" />
        <p className="mt-3 font-mono text-[12px] text-muted-2">Last updated: {updated}</p>
        <p data-ai-summary="lead" className="mt-6 leading-relaxed text-muted">{summary}</p>
        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-muted [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
