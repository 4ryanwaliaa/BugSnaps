import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Link from "@/components/site/content-link";
import { FilmPlayer } from "@/components/site/film-player";
import { Section, SectionTitle } from "@/components/site/page-parts";
import {
  FILM_GROUPS,
  FILMS_PATH,
  TOOL_FILMS,
  filmsIn,
  filmYoutubeUrl,
  type FilmGroupId,
  type FilmId,
  type FilmLink,
  type ToolFilm,
} from "@/lib/tool-films";
import { cn } from "@/lib/utils";

function isExternal(href: string) {
  return href.startsWith("http");
}

/** The button that takes a viewer from a film to the tool it shows. */
function TryIt({ link, className }: { link: FilmLink; className?: string }) {
  const Icon = isExternal(link.href) ? ArrowUpRight : ArrowRight;
  return (
    <Link href={link.href} className={cn("inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline", className)}>
      {link.label} <Icon className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

function YoutubeLink({ film }: { film: ToolFilm }) {
  return (
    <a
      href={filmYoutubeUrl(film)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-foreground hover:underline"
    >
      YouTube<span className="sr-only">: {film.title} (opens in a new tab)</span>
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

/** The tool's limits. Shown wherever its films are, because a 30-second film can't cover them. */
function GoodToKnow({ group, className }: { group: FilmGroupId; className?: string }) {
  return (
    <p className={cn("text-sm leading-relaxed text-muted", className)}>
      <span className="font-medium text-foreground">Good to know:</span> {FILM_GROUPS[group].goodToKnow}
    </p>
  );
}

/** The three films of one tool, side by side on wide screens. */
export function FilmGrid({ group, placement }: { group: FilmGroupId; placement: string }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 md:grid-cols-3">
      {filmsIn(group).map((film) => (
        <li key={film.id} className="flex flex-col">
          <FilmPlayer film={film} placement={placement} />
          <h3 className="mt-4 text-base font-semibold leading-snug tracking-tight text-balance">{film.title}</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{film.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-5">
            <TryIt link={film.cta} />
            <YoutubeLink film={film} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** What the tool does, what to expect from it, and where to try it. */
export function FilmGroupIntro({ group, titleId }: { group: FilmGroupId; titleId: string }) {
  const { name, tagline, headline, what, points, cta, more } = FILM_GROUPS[group];
  const Icon = isExternal(cta.href) ? ArrowUpRight : ArrowRight;
  return (
    <div className="grid gap-x-12 gap-y-7 lg:grid-cols-2">
      <div>
        <p className="text-sm font-medium text-coral">
          {name} <span className="text-muted">· {tagline}</span>
        </p>
        <h2 id={titleId} className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{headline}</h2>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted text-pretty">{what}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href={cta.href} className="site-button site-button-primary min-h-12 px-6 text-sm">
            {cta.label} <Icon className="h-4 w-4" aria-hidden="true" />
          </Link>
          {more ? <TryIt link={more} /> : null}
        </div>
      </div>
      <div className="lg:pt-8">
        <ul className="space-y-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-[15px] leading-relaxed">
              <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        <GoodToKnow group={group} className="mt-5 max-w-xl" />
      </div>
    </div>
  );
}

/** A section with one tool's films, for that tool's own page. */
export function ToolFilms({
  group,
  title,
  lead,
  className,
  placement = "product",
}: {
  group: FilmGroupId;
  title: string;
  lead: ReactNode;
  className?: string;
  placement?: string;
}) {
  const titleId = `${group}-films-title`;
  return (
    <Section labelledBy={titleId} className={className}>
      <SectionTitle id={titleId} eyebrow="Short films" title={title} lead={lead} className="mb-10" />
      <FilmGrid group={group} placement={placement} />
      <GoodToKnow group={group} className="mt-8 max-w-3xl border-t border-white/[0.08] pt-6" />
      <Link href={FILMS_PATH} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent hover:underline">
        Watch the films for every tool <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </Section>
  );
}

/** One film next to a short explanation, for a page about a single check. */
export function FilmFeature({
  film: filmId,
  title,
  titleId,
  children,
  placement,
  className,
}: {
  film: FilmId;
  title: string;
  titleId?: string;
  children: ReactNode;
  placement: string;
  className?: string;
}) {
  const film = TOOL_FILMS[filmId];
  return (
    <div className={cn("grid items-center gap-x-10 gap-y-6 md:grid-cols-[1.1fr_1fr]", className)}>
      <FilmPlayer film={film} placement={placement} />
      <div>
        <h2 id={titleId} className="text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl">{title}</h2>
        <div className="mt-3 max-w-xl text-base leading-relaxed text-muted text-pretty">{children}</div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5">
          <Link href={FILMS_PATH} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
            Watch all the films <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <YoutubeLink film={film} />
        </div>
      </div>
    </div>
  );
}
