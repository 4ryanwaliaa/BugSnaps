"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Small motion primitives the marketing pages share. Each one degrades to a
 * still, fully readable element under prefers-reduced-motion.
 */

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Pulls its child a little toward the cursor, and springs back. */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  return (
    <span
      ref={ref}
      className="inline-flex transition-transform duration-200 ease-out motion-reduce:transition-none"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !ref.current || prefersReducedMotion()) return;
        const box = ref.current.getBoundingClientRect();
        const dx = (event.clientX - (box.left + box.width / 2)) * strength;
        const dy = (event.clientY - (box.top + box.height / 2)) * strength;
        ref.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </span>
  );
}

/** A number that counts up the first time it scrolls into view. */
export function CountUp({ to, duration = 1.6, className }: { to: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current || prefersReducedMotion()) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || started.current) return;
        started.current = true;
        observer.disconnect();

        const durationMs = Math.max(100, duration * 1000);
        const start = performance.now();
        setValue(0);

        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(to * eased));
          if (progress < 1) {
            frame = requestAnimationFrame(step);
          }
        };
        frame = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {value.toLocaleString("en-US")}
    </span>
  );
}

/** Tilts its child in 3D toward the cursor, with a glare that follows it. */
export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  return (
    <div className={className} style={{ perspective: 1200 }}>
      <div
        ref={cardRef}
        className="relative transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{ transformStyle: "preserve-3d" }}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || !cardRef.current || prefersReducedMotion()) return;
          const box = cardRef.current.getBoundingClientRect();
          const px = (event.clientX - box.left) / box.width;
          const py = (event.clientY - box.top) / box.height;
          const ry = (px - 0.5) * max * 2;
          const rx = -(py - 0.5) * max * 2;
          cardRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          if (glareRef.current) {
            glareRef.current.style.opacity = "1";
            glareRef.current.style.background = `radial-gradient(600px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(147,197,253,0.10), transparent 45%)`;
          }
        }}
        onPointerLeave={() => {
          if (cardRef.current) cardRef.current.style.transform = "";
          if (glareRef.current) glareRef.current.style.opacity = "0";
        }}
      >
        {children}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-200 motion-reduce:hidden"
        />
      </div>
    </div>
  );
}
