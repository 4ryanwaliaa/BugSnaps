"use client";

import { useEffect, useRef } from "react";
import { Bug, Viewfinder } from "@/components/home/bugs";

const STEPS = [
  { title: "Type your address", text: "You get a grade and the first things to fix in seconds. No account." },
  { title: "Prove the site is yours", text: "Upload a small file or add a DNS record, so nobody else can use MyPentest on it." },
  { title: "Let 62 checks run", text: "The scan looks at pages, sign-ins, files and settings, and shows its proof." },
  { title: "Fix it and scan again", text: "Each finding comes with a fix. A second scan shows what is really gone." },
];

/** Four steps on an ink line. A bug walks along it as you scroll and is snapped at the end. */
export function HuntPath() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let rest: ReturnType<typeof setTimeout>;
    const place = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const height = window.innerHeight;
      const p = Math.min(1, Math.max(0, (height * 0.92 - box.top) / (height * 0.62)));
      element.style.setProperty("--p", p.toFixed(4));
      element.toggleAttribute("data-done", p === 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(place);
      element.setAttribute("data-walking", "");
      clearTimeout(rest);
      rest = setTimeout(() => element.removeAttribute("data-walking"), 160);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(rest);
    };
  }, []);
  return (
    <div ref={root} className="hunt-path" data-done="">
      <div className="hunt-track" aria-hidden="true">
        <span className="hunt-walker">
          <Viewfinder className="hunt-walker-finder" />
          <Bug kind="beetle" color="#ffd02e" />
        </span>
      </div>
      <ol>
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span aria-hidden="true">{i + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
