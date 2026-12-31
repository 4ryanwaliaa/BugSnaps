"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Minus, RotateCcw } from "lucide-react";
import type { FlawResult } from "@/lib/benchmark-results";

export function BenchmarkReplay({ cases }: { cases: readonly FlawResult[] }) {
  const board = useRef<HTMLDivElement>(null);
  const [selected, select] = useState(0);
  const [run, replay] = useState(0);
  const found = cases.filter(([, , detected]) => detected).length;
  const [name, , detected] = cases[selected];

  useEffect(() => {
    const node = board.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        replay(n => n + 1);
        observer.disconnect();
      }
    }, { threshold: .35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="test-story">
      <div>
        <p className="eyebrow">MyPentest benchmark · 29 Dec 2026</p>
        <h2 id="benchmark-title">We planted {cases.length} flaws.<br />MyPentest caught <em>{found}.</em></h2>
        <p>We built {cases.length} test websites with one flaw each and locked them before updating the scanner. Then we tested it on those unseen sites and their repaired copies.</p>
        <p>It missed {cases.length - found} flaws. It flagged none of the planted issues on the repaired copies. This is our own test, and results on your site may differ.</p>
        <a href="/benchmarks#results-title">See the method and full results <ArrowUpRight size={17} /></a>
      </div>
      <div className="test-board" ref={board}>
        <div className="test-key">
          <span><Check size={16} /> {found} caught</span>
          <span><Minus size={16} /> {cases.length - found} missed</span>
          <button type="button" onClick={() => replay(n => n + 1)}><RotateCcw size={15} /> Replay</button>
        </div>
        <div className="test-cells" role="group" aria-label="Select a test site to see its result">
          {cases.map(([label, , hit], i) => {
            const Icon = hit ? Check : Minus;
            return (
              <button type="button" key={label} aria-pressed={selected === i}
                aria-label={`Site ${String(i + 1).padStart(2, "0")}, ${hit ? "caught" : "missed"}, ${label}`}
                data-hit={hit} onClick={() => select(i)}>
                <span key={run} className={run ? "reveal-case" : undefined} style={{ animationDelay: i * 65 + "ms" }}>
                  {String(i + 1).padStart(2, "0")}<Icon size={17} aria-hidden />
                </span>
              </button>
            );
          })}
        </div>
        <div aria-live="polite" aria-atomic="true" className="test-detail">
          <small>Site {selected + 1} of {cases.length} · {detected ? "Caught" : "Missed"}</small>
          <strong>{name}</strong>
        </div>
      </div>
    </div>
  );
}
