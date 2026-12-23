import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { FilmGrid, FilmGroupIntro } from "@/components/site/tool-films";
import { CtaBand, JsonLd, PageHeader, Section, SiteShell } from "@/components/site/page-parts";
import { newAssessmentUrl } from "@/lib/mypentest";
import { pageMetadata, videoObjectJsonLd } from "@/lib/site";
import {
  FILM_GROUP_ORDER,
  FILM_GROUPS,
  FILMS_PATH,
  TOOL_FILMS,
  YOUTUBE_CHANNEL_URL,
  filmFiles,
  filmUploadDate,
} from "@/lib/tool-films";
import { cn } from "@/lib/utils";

const description =
  "Watch 18 short films that show how BugSnaps tools check your website, Windows PC, Wi-Fi, suspicious links and public footprint. Then try each one free.";

export const metadata: Metadata = pageMetadata({
  title: "Security Tool Videos: See How Each One Works",
  description,
  path: FILMS_PATH,
});

const films = FILM_GROUP_ORDER.flatMap((group) => FILM_GROUPS[group].films.map((id) => TOOL_FILMS[id]));

export default function WatchPage() {
  return (
    <SiteShell>
      <JsonLd
        data={films.map((film) => {
          const files = filmFiles(film);
          return videoObjectJsonLd({
            name: film.title,
            description: film.description,
            thumbnailUrl: files.poster,
            uploadDate: filmUploadDate,
            duration: `PT${film.seconds}S`,
            contentUrl: files.src,
            embedUrl: `https://www.youtube.com/embed/${film.youtubeId}`,
          });
        })}
      />
      <PageHeader
        crumbs={[{ name: "Videos", path: FILMS_PATH }]}
        title="See what each tool does in about 30 seconds."
        lead="18 short films, three for each part of BugSnaps. Pick what you want to check, watch one, then try it yourself."
      >
        <nav aria-label="Jump to a tool" className="flex flex-wrap gap-2.5">
          {FILM_GROUP_ORDER.map((group) => (
            <a
              key={group}
              href={`#${group}`}
              className="inline-flex min-h-11 items-center rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm font-medium transition-colors hover:border-white/25 hover:bg-white/[0.08]"
            >
              {FILM_GROUPS[group].name}
            </a>
          ))}
        </nav>
      </PageHeader>

      {FILM_GROUP_ORDER.map((group, index) => (
        <Section
          key={group}
          id={group}
          labelledBy={`${group}-title`}
          className={cn("scroll-mt-6", index > 0 && "border-t border-white/[0.06]", index % 2 === 1 && "bg-surface/40")}
        >
          <FilmGroupIntro group={group} titleId={`${group}-title`} />
          <div className="mt-12">
            <FilmGrid group={group} placement="watch" />
          </div>
        </Section>
      ))}

      <Section labelledBy="about-films-title" className="border-t border-white/[0.06] pb-0 sm:pb-0">
        <h2 id="about-films-title" className="text-xl font-semibold tracking-tight">About these films</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          The people, shops, links and results are made up. Scenes marked “Real screen” show the live product with sample data. The voices are computer made.
        </p>
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent hover:underline"
        >
          Follow us on YouTube<span className="sr-only"> (opens in a new tab)</span> <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </Section>

      <CtaBand
        title="Want a person to test it instead?"
        lead="BugSnaps also does manual penetration testing for websites, apps and APIs. Tell us what you're building and we reply within one business day."
        primary={{ label: "Tell us about your project", href: "/contact" }}
        secondary={{ label: "Start with a free scan", href: newAssessmentUrl() }}
      />
    </SiteShell>
  );
}
