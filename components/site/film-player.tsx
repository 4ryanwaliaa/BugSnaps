"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { filmFiles, filmLength, type ToolFilm } from "@/lib/tool-films";
import { cn } from "@/lib/utils";

/**
 * A film cover that turns into a video when it is pressed. Nothing but a small
 * lazy image is downloaded before that, so a page can show several films.
 */
export function FilmPlayer({ film, placement, className }: { film: ToolFilm; placement: string; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const files = filmFiles(film);

  function start() {
    setPlaying(true);
    trackEvent("film_play", { film: film.id, placement });
  }

  return (
    <div className={cn("ink relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black", className)}>
      {playing ? (
        <video
          ref={(node) => node?.focus({ preventScroll: true })}
          data-film={film.id}
          controls
          autoPlay
          playsInline
          poster={files.poster}
          aria-label={film.title}
          className="h-full w-full object-contain"
          onPlay={(event) => {
            // One film at a time.
            document.querySelectorAll<HTMLVideoElement>("video[data-film]").forEach((other) => {
              if (other !== event.currentTarget) other.pause();
            });
          }}
          onEnded={() => trackEvent("film_end", { film: film.id, placement })}
        >
          <source src={files.src} type="video/mp4" />
          <track kind="captions" src={files.captions} srcLang="en" label="English" default />
        </video>
      ) : (
        <button
          type="button"
          onClick={start}
          aria-label={`Play ${filmLength(film.seconds)} — ${film.title}`}
          className="group/film absolute inset-0 h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
        >
          {/* Pre-sized to 960x540, so it doesn't need the image optimiser. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={files.poster} alt="" width={960} height={540} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          {/* Bottom left keeps the headline, the characters and the "illustration" label in view. */}
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/85 py-2 pl-3 pr-3.5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/25 transition-colors group-hover/film:bg-primary"
          >
            <Play className="h-4 w-4 fill-current" />
            Play <span className="font-normal tabular-nums text-white/85">{filmLength(film.seconds)}</span>
          </span>
        </button>
      )}
    </div>
  );
}
