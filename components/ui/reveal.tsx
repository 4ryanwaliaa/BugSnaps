"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const EASE = "cubic-bezier(0.21, 0.47, 0.32, 0.98)";

type GroupState = { shown: boolean; ready: boolean; stagger: number };
const RevealGroupContext = createContext<GroupState | null>(null);

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setShown(false);
    setReady(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -64px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={
        ready
          ? {
              opacity: shown ? 1 : 0,
              transform: shown ? "translate3d(0, 0, 0)" : `translate3d(0, ${y}px, 0)`,
              transition: `opacity 0.7s ${EASE} ${delay}s, transform 0.7s ${EASE} ${delay}s`,
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}

/** Staggers direct children reveals. Wrap items in <RevealItem>. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setShown(false);
    setReady(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -64px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <RevealGroupContext.Provider value={{ shown, ready, stagger }}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </RevealGroupContext.Provider>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const group = useContext(RevealGroupContext);
  const [delay, setDelay] = useState(0);
  const [standaloneShown, setStandaloneShown] = useState(true);
  const [standaloneReady, setStandaloneReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (group) {
      if (!group.ready) return;
      const parent = el.parentElement;
      if (parent) {
        const idx = Array.prototype.indexOf.call(parent.children, el);
        if (idx > 0) setDelay(idx * group.stagger);
      }
      return;
    }
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setStandaloneShown(false);
    setStandaloneReady(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStandaloneShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -64px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [group]);

  const active = group ? group.shown : standaloneShown;
  const ready = group ? group.ready : standaloneReady;

  return (
    <div
      ref={ref}
      className={className}
      style={
        ready
          ? {
              opacity: active ? 1 : 0,
              transform: active ? "translate3d(0, 0, 0)" : "translate3d(0, 24px, 0)",
              transition: `opacity 0.7s ${EASE} ${delay}s, transform 0.7s ${EASE} ${delay}s`,
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
