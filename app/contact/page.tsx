import type { Metadata } from "next";
import { Container, JsonLd, PageHeader, SiteShell } from "@/components/site/page-parts";
import { ContactForm } from "@/components/sections/contact";
import { LocationMap } from "@/components/site/location-map";
import { absoluteUrl, ORG_ID, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact BugSnaps - Remote US & Global Penetration Testing",
  absoluteTitle: true,
  description:
    "Contact BugSnaps for remote US, India, and global penetration testing: web apps, APIs, and expert VAPT engagements from our Gurugram HQ.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <SiteShell>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact BugSnaps",
        url: absoluteUrl("/contact"),
        about: { "@id": ORG_ID },
        spatialCoverage: [
          { "@type": "Country", name: "United States" },
          { "@type": "Place", name: "Worldwide" },
        ],
      }} />
      <PageHeader
        crumbs={[{ name: "Contact", path: "/contact" }]}
        title="Tell us what you're building."
        lead="We reply within one business day with honest advice - even if that advice is that you don't need us yet, or that MyPentest's free tier will do."
      />
      <div className="paper"><Container className="py-14 sm:py-20">
        <ContactForm />
        <LocationMap />
      </Container></div>
    </SiteShell>
  );
}
