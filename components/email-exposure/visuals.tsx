"use client";

/*
 * The animated pieces of the Email Breach Check: exposure gauge, count-ups,
 * leak timeline, data-type grid and the breach inbox. Every number shown comes
 * from the lookup result; nothing here is decorative data.
 *
 * Motion rules: everything settles on its final value without animation when
 * the reader prefers reduced motion, and count-ups always land on the real
 * value even if animation frames are paused (background tab).
 */
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import {
  AtSign, Briefcase, Cake, ChevronDown, CircleUser, Fingerprint, Globe, IdCard, Inbox, KeyRound, Mail, MapPin, Network, Phone, Search, ShieldAlert, ShieldCheck, UserRound,
} from "lucide-react";
import { guidanceFor, riskFor } from "@/lib/email-exposure/advice";
import type { Breach, ExposureLevel, ExposureSummary } from "@/lib/email-exposure/types";
import { formatDate } from "./parts";

const EASE = [0.16, 1, 0.3, 1] as const;

export const LEVEL_STYLE: Record<ExposureLevel, { label: string; stamp: string; color: string; text: string; glow: string; border: string; fraction: number }> = {
  none: { label: "No known breaches", stamp: "All clear", color: "#34d399", text: "text-emerald-300", glow: "from-emerald-400/20", border: "border-emerald-400/25", fraction: 0.06 },
  low: { label: "Low exposure", stamp: "Low", color: "#22d3ee", text: "text-cyan-300", glow: "from-cyan-400/20", border: "border-cyan-400/25", fraction: 0.32 },
  medium: { label: "Medium exposure", stamp: "Medium", color: "#fbbf24", text: "text-amber-300", glow: "from-amber-400/20", border: "border-amber-400/25", fraction: 0.62 },
  high: { label: "High exposure", stamp: "High risk", color: "#fb7185", text: "text-rose-300", glow: "from-rose-500/25", border: "border-rose-400/30", fraction: 0.93 },
};

/** Counts up to `value` once it scrolls into view; always ends on the real number. */
export function CountUp({ value, className, duration = 1.6 }: { value: number; className?: string; duration?: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce || document.hidden || value === 0) { setShown(value); return; }
    const controls = animate(0, value, { duration, ease: EASE, onUpdate: (v) => setShown(Math.round(v)) });
    const settle = window.setTimeout(() => setShown(value), duration * 1000 + 250);
    return () => { controls.stop(); window.clearTimeout(settle); };
  }, [inView, reduce, value, duration]);
  return <span ref={ref} className={className}>{shown.toLocaleString("en-IN")}</span>;
}

/** A half-circle meter whose needle swings to the exposure level. */
export function ExposureGauge({ level }: { level: ExposureLevel }) {
  const reduce = useReducedMotion();
  const style = LEVEL_STYLE[level];
  const arc = "M 20 100 A 80 80 0 0 1 180 100";
  const angle = -90 + 180 * style.fraction;
  return (
    <svg viewBox="0 0 200 118" className="w-full max-w-[260px]" role="img" aria-label={`Exposure meter: ${style.label}`}>
      <defs>
        <linearGradient id="ebc-gauge-track" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#34d399" /><stop offset="40%" stopColor="#22d3ee" /><stop offset="70%" stopColor="#fbbf24" /><stop offset="100%" stopColor="#fb7185" />
        </linearGradient>
        <filter id="ebc-gauge-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <path d={arc} fill="none" stroke="rgb(255 255 255 / .07)" strokeWidth="14" strokeLinecap="round" />
      <path d={arc} fill="none" stroke="url(#ebc-gauge-track)" strokeOpacity=".22" strokeWidth="14" strokeLinecap="round" />
      <motion.path
        d={arc} fill="none" stroke={style.color} strokeWidth="14" strokeLinecap="round" filter="url(#ebc-gauge-glow)"
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: style.fraction }} transition={{ duration: 1.5, ease: EASE, delay: 0.15 }}
        style={reduce ? { pathLength: style.fraction } : undefined}
      />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const a = Math.PI * (1 - t);
        return <line key={t} x1={100 + 62 * Math.cos(a)} y1={100 - 62 * Math.sin(a)} x2={100 + 56 * Math.cos(a)} y2={100 - 56 * Math.sin(a)} stroke="rgb(255 255 255 / .25)" strokeWidth="1.5" />;
      })}
      <motion.g
        initial={reduce ? false : { rotate: -90 }} animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 60, damping: 9, delay: 0.25 }}
        style={{ originX: 0.5, originY: 1, ...(reduce ? { rotate: angle } : {}) }}
      >
        <line x1="100" y1="100" x2="100" y2="38" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
      <circle cx="100" cy="100" r="8" fill="#0b1217" stroke="white" strokeWidth="2.5" />
      <text x="20" y="116" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px] uppercase">Low</text>
      <text x="180" y="116" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px] uppercase">High</text>
    </svg>
  );
}

function year(value: string) {
  return /^\d{4}/.test(value) ? Number(value.slice(0, 4)) : null;
}

/** The exposure headline: email "envelope", stamp, meter and the big numbers. */
export function ExposureDashboard({ email, summary, breaches }: { email: string; summary: ExposureSummary; breaches: Breach[] }) {
  const reduce = useReducedMotion();
  const style = LEVEL_STYLE[summary.level];
  const first = summary.firstBreach ? year(summary.firstBreach) : null;
  const latest = summary.latestBreach ? year(summary.latestBreach) : null;
  const recent = breaches.filter((b) => b.breachDate && Date.now() - Date.parse(b.breachDate.length === 7 ? `${b.breachDate}-01` : b.breachDate) < 1000 * 60 * 60 * 24 * 365 * 2).length;
  const Icon = summary.level === "none" ? ShieldCheck : ShieldAlert;
  return (
    <motion.section
      aria-label="Exposure summary"
      initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}
      className={`relative overflow-hidden rounded-3xl border ${style.border} bg-[#0a1015]`}
    >
      <div aria-hidden="true" className={`pointer-events-none absolute -top-24 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full bg-gradient-to-b ${style.glow} to-transparent blur-3xl`} />
      <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-50" />

      {/* Envelope strip: the address as the "recipient", with a postage-style stamp. */}
      <div className="relative flex items-center justify-between gap-3 border-b border-white/[.07] px-5 py-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[.04]"><Mail className="h-4 w-4 text-zinc-300" aria-hidden="true" /></span>
          <div className="min-w-0"><p className="font-mono text-[10px] uppercase tracking-[.18em] text-zinc-500">Report for</p><p className="truncate font-mono text-sm text-zinc-100">{email}</p></div>
        </div>
        <motion.span
          initial={reduce ? false : { opacity: 0, scale: 1.8, rotate: -24 }} animate={{ opacity: 1, scale: 1, rotate: -8 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.9 }}
          style={{ borderColor: style.color, color: style.color }}
          className="shrink-0 rounded-md border-2 border-dashed px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[.16em] sm:text-xs"
        >
          {style.stamp}
        </motion.span>
      </div>

      <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-center lg:gap-10">
        <div className="flex flex-col items-center">
          <ExposureGauge level={summary.level} />
          <p className={`-mt-1 flex items-center gap-1.5 text-sm font-semibold ${style.text}`}><Icon className="h-4 w-4" aria-hidden="true" />{style.label}</p>
        </div>
        <div className="min-w-0">
          <p className="flex items-baseline gap-3">
            <CountUp value={summary.breachCount} className={`text-6xl font-semibold tracking-[-.05em] tabular-nums sm:text-7xl ${summary.breachCount ? "text-white" : "text-emerald-300"}`} />
            <span className="text-base text-zinc-400 sm:text-lg">{summary.breachCount === 1 ? "breach includes" : "breaches include"} this email</span>
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">{summary.reason}</p>
        </div>
      </div>

      <dl className="relative grid grid-cols-2 border-t border-white/[.07] sm:grid-cols-4">
        <Stat label="Password leaked" tone={summary.passwordLeaked ? "text-rose-300" : "text-emerald-300"}>
          {summary.passwordsExposed === null ? (summary.passwordLeaked ? "Yes" : "No") : <><CountUp value={summary.passwordsExposed} /> {summary.passwordsExposed === 1 ? "breach" : "breaches"}</>}
        </Stat>
        <Stat label="Kinds of data leaked"><CountUp value={summary.dataTypes.length} /></Stat>
        <Stat label="Exposed since">{first ?? "None"}{first && latest && latest > first ? <span className="ml-1.5 text-xs font-normal text-zinc-500">{latest - first + 1} years</span> : null}</Stat>
        <Stat label="In the last 2 years" tone={recent ? "text-amber-300" : undefined}><CountUp value={recent} /></Stat>
      </dl>
    </motion.section>
  );
}

function Stat({ label, tone, children }: { label: string; tone?: string; children: React.ReactNode }) {
  return (
    <div className="border-white/[.07] px-5 py-4 sm:px-7 [&:nth-child(-n+2)]:border-b [&:nth-child(odd)]:border-r sm:border-r sm:last:border-r-0 sm:[&:nth-child(-n+2)]:border-b-0">
      <dt className="text-[11px] uppercase tracking-[.12em] text-zinc-500">{label}</dt>
      <dd className={`mt-1.5 text-xl font-semibold tabular-nums ${tone ?? "text-zinc-100"}`}>{children}</dd>
    </div>
  );
}

/** Breaches per year, as bars that grow in. Undated breaches are counted, not plotted. */
export function LeakTimeline({ breaches }: { breaches: Breach[] }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const { years, max, peak, undated } = useMemo(() => {
    const counts = new Map<number, number>();
    let undated = 0;
    for (const b of breaches) {
      const y = year(b.breachDate);
      if (y === null) undated += 1;
      else counts.set(y, (counts.get(y) ?? 0) + 1);
    }
    const keys = [...counts.keys()];
    if (!keys.length) return { years: [] as { year: number; count: number }[], max: 0, peak: null as { year: number; count: number } | null, undated };
    const from = Math.min(...keys);
    const to = Math.max(...keys);
    const years = Array.from({ length: to - from + 1 }, (_, i) => ({ year: from + i, count: counts.get(from + i) ?? 0 }));
    const peak = years.reduce((a, b) => (b.count > a.count ? b : a));
    return { years, max: peak.count, peak, undated };
  }, [breaches]);
  if (years.length < 2) return null;
  const label = (y: number, i: number) => i === 0 || i === years.length - 1 || y % 5 === 0;
  return (
    <section aria-labelledby="timeline-title" className="rounded-3xl border border-white/[.08] bg-[#0a1015] p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-zinc-500">Leak timeline</p>
          <h3 id="timeline-title" className="mt-2 text-lg font-semibold text-white">When this email leaked, year by year</h3>
        </div>
        {peak && <p className="text-sm text-zinc-400">Worst year: <span className="font-semibold text-rose-300">{peak.year}</span> with {peak.count} {peak.count === 1 ? "breach" : "breaches"}</p>}
      </div>
      <div ref={ref} className="mt-6 flex h-44 items-end gap-[3px] sm:h-52 sm:gap-1.5" role="img" aria-label={`Breaches per year from ${years[0].year} to ${years[years.length - 1].year}. Most in ${peak?.year}.`}>
        {years.map(({ year: y, count }, i) => {
          const height = count ? Math.max(6, (count / max) * 100) : 2;
          const hot = peak && y === peak.year;
          return (
            <div key={y} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
              {count > 0 && <span className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-white/10 bg-[#0d1419] px-2 py-1 font-mono text-[10px] text-zinc-200 group-hover:block">{y}: {count}</span>}
              <motion.div
                initial={reduce ? false : { height: 0 }} animate={inView || reduce ? { height: `${height}%` } : { height: 0 }} transition={{ duration: 0.9, ease: EASE, delay: reduce ? 0 : i * 0.035 }}
                style={reduce ? { height: `${height}%` } : undefined}
                className={`w-full rounded-t-[3px] ${count === 0 ? "bg-white/[.06]" : hot ? "bg-gradient-to-t from-rose-500/70 to-rose-300 shadow-[0_0_18px_rgb(251_113_133/.45)]" : "bg-gradient-to-t from-cyan-500/40 to-cyan-300/90 group-hover:to-white"}`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[3px] sm:gap-1.5" aria-hidden="true">
        {years.map(({ year: y }, i) => <span key={y} className="min-w-0 flex-1 text-center font-mono text-[9px] text-zinc-500 sm:text-[10px]">{label(y, i) ? `'${String(y).slice(2)}` : ""}</span>)}
      </div>
      {undated > 0 && <p className="mt-3 text-xs text-zinc-500">{undated} more {undated === 1 ? "breach has" : "breaches have"} no reported date.</p>}
    </section>
  );
}

const TYPE_ICON: Record<string, ComponentType<{ className?: string }>> = {
  "passwords": KeyRound, "phone numbers": Phone, "physical addresses": MapPin, "dates of birth": Cake, "government issued ids": IdCard,
  "names": UserRound, "usernames": AtSign, "email addresses": Mail, "ip addresses": Network, "geographic locations": Globe,
  "employers": Briefcase, "job titles": Briefcase, "genders": CircleUser,
};

const RISK_TILE = {
  high: { tile: "border-rose-400/30 bg-gradient-to-br from-rose-500/[.14] to-rose-500/[.02]", icon: "border-rose-400/30 bg-rose-400/15 text-rose-200", tag: "text-rose-300", word: "Act now" },
  medium: { tile: "border-amber-400/25 bg-gradient-to-br from-amber-400/[.10] to-transparent", icon: "border-amber-400/25 bg-amber-400/10 text-amber-200", tag: "text-amber-300", word: "Be careful" },
  low: { tile: "border-white/[.08] bg-white/[.025]", icon: "border-white/10 bg-white/[.05] text-zinc-300", tag: "text-zinc-500", word: "Low risk" },
} as const;

/** One tile per kind of leaked data, riskiest first, with what it lets someone do. */
export function DataTypeGrid({ dataTypes }: { dataTypes: { name: string; count: number }[] }) {
  const reduce = useReducedMotion();
  if (!dataTypes.length) return null;
  const order = { high: 0, medium: 1, low: 2 } as const;
  const sorted = [...dataTypes].sort((a, b) => order[riskFor(a.name)] - order[riskFor(b.name)]);
  return (
    <section aria-labelledby="types-title" className="rounded-3xl border border-white/[.08] bg-[#0a1015] p-5 sm:p-7">
      <p className="font-mono text-[10px] uppercase tracking-[.18em] text-zinc-500">What leaked</p>
      <h3 id="types-title" className="mt-2 text-lg font-semibold text-white">{sorted.length} kinds of your data are out there</h3>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((t, i) => {
          const risk = riskFor(t.name);
          const s = RISK_TILE[risk];
          const Icon = TYPE_ICON[t.name.toLowerCase()] ?? Fingerprint;
          return (
            <motion.li
              key={t.name}
              initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.45, ease: EASE, delay: reduce ? 0 : Math.min(i, 12) * 0.045 }}
              className={`flex gap-3 rounded-2xl border p-4 ${s.tile}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${s.icon}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-zinc-100">{t.name}<span className={`font-mono text-[10px] uppercase tracking-wider ${s.tag}`}>{s.word}</span>{t.count > 1 && <span className="font-mono text-[10px] text-zinc-500">in {t.count} breaches</span>}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">{guidanceFor(t.name).meaning}</p>
              </div>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-zinc-500">These are the kinds of data, never the values. Nobody can see your actual leaked details here.</p>
    </section>
  );
}

const AVATAR = ["from-cyan-400 to-blue-500", "from-violet-400 to-fuchsia-500", "from-rose-400 to-orange-400", "from-emerald-400 to-teal-500", "from-amber-300 to-orange-500", "from-sky-400 to-indigo-500", "from-pink-400 to-rose-500", "from-lime-300 to-emerald-500"];

export function avatarTone(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR[h % AVATAR.length];
}

function isRecent(date: string) {
  if (!date) return false;
  const t = Date.parse(date.length === 7 ? `${date}-01` : date);
  return Number.isFinite(t) && Date.now() - t < 1000 * 60 * 60 * 24 * 365 * 2;
}

const PAGE = 12;

/** The breaches as an inbox: one "message" per breach, newest first, with a filter. */
export function BreachInbox({ breaches }: { breaches: Breach[] }) {
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? breaches.filter((b) => b.title.toLowerCase().includes(q) || b.domain.includes(q)) : breaches;
  }, [breaches, query]);
  const shown = all || query ? filtered : filtered.slice(0, PAGE);
  const newCount = breaches.filter((b) => isRecent(b.breachDate)).length;
  if (!breaches.length) return null;
  return (
    <section aria-labelledby="inbox-title" className="overflow-hidden rounded-3xl border border-white/[.08] bg-[#0a1015]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] bg-white/[.02] px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Inbox className="h-5 w-5 text-cyan-300" aria-hidden="true" />
          <h3 id="inbox-title" className="text-base font-semibold text-white">Breach inbox</h3>
          <span className="rounded-full bg-rose-500/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">{breaches.length}</span>
          {newCount > 0 && <span className="hidden rounded-full border border-amber-400/30 px-2 py-0.5 font-mono text-[10px] text-amber-300 sm:inline">{newCount} recent</span>}
        </div>
        <label className="relative w-full sm:w-64">
          <span className="sr-only">Filter breaches</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search breaches" className="h-10 w-full rounded-xl border border-white/10 bg-black/30 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-300/50 focus:outline-none" />
        </label>
      </div>
      <ul className="divide-y divide-white/[.05]">
        {shown.map((b, i) => {
          const fresh = isRecent(b.breachDate);
          return (
            <motion.li
              key={b.name}
              initial={reduce || i >= PAGE ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE, delay: i < PAGE ? i * 0.04 : 0 }}
              className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[.03] sm:gap-4 sm:px-6"
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${fresh ? "bg-cyan-300 shadow-[0_0_8px_rgb(103_232_249)]" : "bg-transparent"}`} aria-hidden="true" />
              <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarTone(b.name)} text-sm font-bold text-white shadow-lg`}>{b.title.replace(/^[^a-z0-9]+/i, "").slice(0, 1).toUpperCase() || "?"}</span>
              <div className="min-w-0 flex-1">
                <p className="flex min-w-0 items-baseline gap-2">
                  <span className={`truncate text-sm ${fresh ? "font-semibold text-white" : "font-medium text-zinc-200"}`}>{b.title}</span>
                  {fresh && <span className="shrink-0 rounded bg-cyan-300/15 px-1.5 font-mono text-[9px] uppercase tracking-wider text-cyan-200">Recent</span>}
                  {b.stealerLog && <span className="shrink-0 rounded bg-rose-400/15 px-1.5 font-mono text-[9px] uppercase tracking-wider text-rose-200">Stealer log</span>}
                  {b.spamList && <span className="shrink-0 rounded bg-white/10 px-1.5 font-mono text-[9px] uppercase tracking-wider text-zinc-300">Combined list</span>}
                </p>
                <p className="truncate text-xs text-zinc-500">Your email was in this breach{b.pwnCount > 0 ? ` · ${b.pwnCount.toLocaleString("en-IN")} accounts` : ""}</p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-zinc-500 tabular-nums">{b.breachDate ? formatDate(b.breachDate) : "No date"}</span>
            </motion.li>
          );
        })}
      </ul>
      {!shown.length && <p className="px-6 py-8 text-center text-sm text-zinc-500">No breach matches “{query}”.</p>}
      {!all && !query && filtered.length > PAGE && (
        <button type="button" onClick={() => setAll(true)} className="flex w-full items-center justify-center gap-2 border-t border-white/[.07] bg-white/[.02] py-3.5 text-sm font-medium text-cyan-200 transition-colors hover:bg-white/[.05]">
          Show all {filtered.length} breaches <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

const HEX = "0123456789abcdef";

/** Shows the real hash that was sent, "decoding" into place. */
export function HashReveal({ value }: { value: string }) {
  const reduce = useReducedMotion();
  const [text, setText] = useState(value);
  useEffect(() => {
    if (reduce || document.hidden) { setText(value); return; }
    let step = 0;
    const id = window.setInterval(() => {
      step += 1;
      const fixed = Math.floor((step / 18) * value.length);
      setText(value.split("").map((c, i) => (i < fixed ? c : HEX[Math.floor(Math.random() * 16)])).join(""));
      if (fixed >= value.length) { window.clearInterval(id); setText(value); }
    }, 40);
    return () => window.clearInterval(id);
  }, [value, reduce]);
  return <span className="break-all font-mono text-cyan-200">{text}</span>;
}
