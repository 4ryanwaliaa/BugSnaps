"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Bug, Viewfinder, type BugKind } from "@/components/home/bugs";
import { cn } from "@/lib/utils";

/*
 * An example shop with five bugs on it. The viewfinder walks from one to the
 * next and "snaps" it: the bug stops, and the card underneath says what it is
 * and how to fix it. Visitors can catch them by hand; doing so stops the show.
 * Every flaw here is one that MyPentest looks for. The shop is made up, and
 * says so.
 */

type Flaw = { kind: BugKind; color: string; x: number; y: number; turn: number; name: string; level: "High" | "Medium" | "Low"; text: string; fix: string };

const FLAWS: Flaw[] = [
  { kind: "beetle", color: "#ffd02e", x: 74, y: 25, turn: -28, name: "The search box repeats code", level: "Medium", text: "A crafted link could run a script in your visitor's browser.", fix: "Escape what people type before you show it." },
  { kind: "spider", color: "#b7a2ff", x: 19, y: 52, turn: 24, name: "One customer can open another's order", level: "High", text: "Changing the number in the address shows somebody else's order.", fix: "Check who owns the order on every request." },
  { kind: "tick", color: "#ff8a6b", x: 52, y: 60, turn: 160, name: "A settings file is public", level: "High", text: "Anyone who guesses its name can download it, passwords included.", fix: "Move it off the website and change the passwords." },
  { kind: "ladybird", color: "#ff9fc2", x: 84, y: 71, turn: -70, name: "Signing out doesn't sign you out", level: "Medium", text: "The old session still works on a shared computer.", fix: "End the session on the server, not only in the browser." },
  { kind: "ant", color: "#5fd9a9", x: 31, y: 87, turn: 80, name: "An old library with known holes", level: "Medium", text: "The page loads a version whose flaws are public.", fix: "Update it, then scan again to confirm." },
];

const STEP_MS = 3800;

export function BugHunt() {
  const [at, setAt] = useState(0);
  const [caught, setCaught] = useState<readonly number[]>([0]);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  // Starts by itself only for people who haven't asked for less motion.
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!calm.matches);
    const onChange = () => { if (calm.matches) setPlaying(false); };
    calm.addEventListener("change", onChange);
    return () => calm.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => {
      const next = (at + 1) % FLAWS.length;
      setAt(next);
      setCaught((list) => (next === 0 ? [0] : [...new Set([...list, next])]));
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, visible, at]);

  const pick = (index: number) => {
    setPlaying(false);
    setAt(index);
    setCaught((list) => [...new Set([...list, index])]);
  };
  const flaw = FLAWS[at];

  return (
    <div ref={root} className="hunt" data-walking={visible && playing ? "" : undefined}>
      <div className="hunt-window">
        <div className="hunt-bar" aria-hidden="true">
          <i /><i /><i />
          <span>shop.example</span>
        </div>
        <div className="hunt-page">
          <div aria-hidden="true" className="hunt-site">
            <div className="hunt-site-head"><b>Clay &amp; Co.</b><span /></div>
            <div className="hunt-tiles">
              {["#ffd9cc", "#d5e6ff", "#d9f5e8"].map((color, i) => (
                <div key={color} style={{ background: color }}>
                  <svg viewBox="0 0 60 60" fill="#fff" stroke="#0b1020" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                    {i === 0 && <path d="M14 18H42V40Q42 48 34 48H22Q14 48 14 40ZM42 24H48Q53 24 53 30T48 37H42" />}
                    {i === 1 && <path d="M8 26H52Q50 48 30 48T8 26ZM22 48H38V53H22Z" />}
                    {i === 2 && <path d="M23 8H37V16Q48 24 48 36T36 53H24Q12 48 12 36T23 16Z" />}
                  </svg>
                </div>
              ))}
            </div>
            <div className="hunt-lines"><span /><span /><span /></div>
          </div>
          {FLAWS.map((f, i) => (
            <button
              key={f.name}
              type="button"
              className="hunt-bug"
              style={{ left: `${f.x}%`, top: `${f.y}%`, "--turn": `${f.turn}deg`, "--i": i } as React.CSSProperties}
              data-caught={caught.includes(i) ? "" : undefined}
              aria-pressed={i === at}
              aria-label={`Problem ${i + 1} of ${FLAWS.length}: ${f.name}`}
              onClick={() => pick(i)}
            >
              <Bug kind={f.kind} color={f.color} />
            </button>
          ))}
          <div className="hunt-finder" style={{ left: `${flaw.x}%`, top: `${flaw.y}%` }} aria-hidden="true">
            <Viewfinder key={at} className="hunt-snap" />
          </div>
        </div>
      </div>
      <div className="hunt-card" aria-live={playing ? "off" : "polite"}>
        <div key={at} className="hunt-card-in">
          <p className="hunt-card-top">
            <strong>{flaw.name}</strong>
            <span className={cn("hunt-level", `hunt-${flaw.level.toLowerCase()}`)}>{flaw.level}</span>
          </p>
          <p>{flaw.text} <b>Fix:</b> {flaw.fix}</p>
        </div>
      </div>
      <div className="hunt-foot">
        <button type="button" onClick={() => setPlaying((on) => !on)} aria-label={playing ? "Pause the animation" : "Play the animation"}>
          {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        </button>
        <p>Made-up shop. {caught.length} of {FLAWS.length} bugs snapped. Tap one yourself.</p>
      </div>
    </div>
  );
}
