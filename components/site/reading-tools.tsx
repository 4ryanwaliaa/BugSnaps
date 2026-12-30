"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, Check, Link2, List } from "lucide-react";

type Part = { label: string; id: string };

/** Derive the outline from actual rendered headings, including guide and article templates. */
export function ReadingTools() {
  const path = usePathname();
  const [parts, setParts] = useState<Part[]>([]);
  const [current, setCurrent] = useState("");
  const [active, show] = useState(false);
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (path === "/") return;
    const main = document.querySelector("main.public-site");
    if (!main) return;
    const items = Array.from(main.querySelectorAll<HTMLElement>("h2[id]"))
      .filter(el => el.offsetHeight && el.innerText && !el.closest("aside"));
    if (items.length < 3) return;
    setParts(items.map(el => ({ label: el.innerText, id: el.id })));
    let frame = 0;
    const update = () => {
      frame = 0;
      const end = main.getBoundingClientRect().bottom - innerHeight;
      const progress = Math.min(1, scrollY / Math.max(1, end + scrollY));
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      const showing = scrollY > 480 && end > -200;
      show(showing);
      if (!showing && panel.current) panel.current.open = false;
      const section = items.filter(h => h.getBoundingClientRect().top < 185).at(-1);
      setCurrent(section?.id || "");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const dismiss = (e: Event) => {
      if (!panel.current?.open) return;
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e.type === "pointerdown" && panel.current.contains(e.target as Node)) return;
      panel.current.open = false;
      if (e.type === "keydown") panel.current.querySelector("summary")?.focus();
    };
    update();
    window.addEventListener("scroll", schedule, { passive:true });
    window.addEventListener("resize", schedule);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [path]);

  const address = path + (current ? "#" + encodeURIComponent(current) : "");
  async function copySection() {
    try { await navigator.clipboard.writeText(new URL(address, window.location.origin).href); setCopy("copied"); }
    catch { setCopy("manual"); }
  }
  if (!parts.length) return null;
  return (
    <>
      <div className="reading-progress" ref={bar} aria-hidden />
      <div className="reading-tools" hidden={!active}>
        <details ref={panel} onToggle={() => setCopy("idle")}>
          <summary aria-label="On this page"><List size={19} /><span>On this page</span></summary>
          <div>
            <nav aria-label="Page outline">
              {parts.map(item => <a key={item.id} aria-current={item.id === current ? "location" : undefined}
                href={"#" + encodeURIComponent(item.id)} onClick={() => { if (panel.current) panel.current.open = false; }}>{item.label}</a>)}
            </nav>
            <button type="button" onClick={copySection}>
              {copy === "copied" ? <Check size={16} /> : <Link2 size={16} />} {copy === "copied" ? "Link copied" : "Copy section link"}
            </button>
            {copy === "manual" && <input readOnly onFocus={e => e.target.select()} aria-label="Section link" value={new URL(address, window.location.origin).href} />}
          </div>
        </details>
        <a href="#main" aria-label="Back to top"><ArrowUp size={18} /></a>
      </div>
    </>
  );
}
