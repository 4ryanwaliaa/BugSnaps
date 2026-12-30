"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** A decorative point mesh. Nothing here represents live checks or user activity. */
export function SignalField({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !host) return;

    let width = 0, height = 0, frame = 0, previous = 0, time = 0, visible = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -1000, y: -1000 };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const step = width < 700 ? 9 : compact ? 12 : 9;
      const rows = compact ? 15 : 28;
      const base = compact ? 0.66 : 0.57;
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1);
        ctx.beginPath();
        ctx.fillStyle = `rgba(31,105,244,${.52 - v * .31})`;
        for (let x = 0; x < width + 8; x += step) {
          const u = x / width;
          const p = u * 8.1 + time * .51 + v * 1.95;
          const wave = Math.sin(p) * .14 + Math.sin(u * 13 - time * .42 + v * 2.8) * .052;
          const y = (base + wave + (v - .5) * .33) * height;
          const dx = x - pointer.x, dy = y - pointer.y;
          const push = Math.max(0, 1 - Math.hypot(dx, dy) / 150) ** 2;
          const radius = 1.45 - v * .62 + push * 1.4;
          const cx = x + dx * push * .55, cy = y + dy * push * .55;
          ctx.moveTo(cx + radius, cy);
          ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
        }
        ctx.fill();
      }
    };
    const loop = (now: number) => {
      if (now - previous >= 42) {
        time += Math.min(80, now - previous) / 1000;
        previous = now;
        draw();
      }
      frame = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      draw();
      if (!paused && visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const leave = () => { pointer.x = -1000; };
    resize.observe(canvas);
    visibility.observe(canvas);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [paused, compact]);
  return (
    <>
      <canvas aria-hidden ref={ref} className={compact ? "signal-field compact" : "signal-field"} />
      <button type="button" className="motion-switch" aria-label={paused ? "Resume animation" : "Pause animation"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
    </>
  );
}
