"use client";

import { useState } from "react";
import { Play } from "lucide-react";

export function TutorialVideo() {
  const [loaded, setLoaded] = useState(false);

  return (
    <section id="how-to-use" aria-labelledby="tutorial-title" className="py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-6">
      <h2 id="tutorial-title" className="text-3xl font-semibold tracking-tight">How to use BugSnaps</h2>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
        Get to know MyPentest, BugSnaps&apos; web application security assessment tool, in this quick video.
      </p>
      <div className={`mt-8 overflow-hidden rounded-2xl border border-white/10 bg-surface ${loaded ? "aspect-video" : "h-64"}`}>
        {loaded ? (
          <iframe
            src="https://www.youtube-nocookie.com/embed/wZM29H-GTvU?autoplay=1"
            title="How to use BugSnaps: MyPentest video walkthrough"
            className="h-full w-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="flex h-full w-full flex-col items-center justify-center gap-4 bg-surface px-6 text-center transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white"><Play className="h-7 w-7" aria-hidden="true" /></span>
            <span className="text-lg font-semibold sm:text-2xl">Watch the MyPentest walkthrough</span>
            <span className="text-xs text-muted">Loads YouTube when you press play</span>
          </button>
        )}
      </div>
      <a href="https://www.youtube.com/watch?v=wZM29H-GTvU" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-accent hover:underline">
        Watch on YouTube ↗
      </a>
      </div>
    </section>
  );
}
