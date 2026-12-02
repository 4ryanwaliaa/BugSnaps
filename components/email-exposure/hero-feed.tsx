/*
 * Hero visual: a slowly scrolling "inbox" of real, well-known breaches that the
 * LeakCheck database lists, with the month LeakCheck gives for each (taken from
 * its public API on 30 Nov 2026). Sensitive sites are left out on purpose.
 * CSS-only, no JavaScript: desktop gets the tall feed, mobile a quiet ticker.
 */
const BREACHES = [
  { name: "Canva", date: "May 2019" },
  { name: "Zomato", date: "May 2017" },
  { name: "MyFitnessPal", date: "Feb 2018" },
  { name: "Chegg", date: "Mar 2018" },
  { name: "Duolingo", date: "Aug 2023" },
  { name: "Bigbasket", date: "Mar 2021" },
  { name: "Trello", date: "Jan 2024" },
  { name: "Dailymotion", date: "Oct 2016" },
  { name: "Wattpad", date: "May 2020" },
  { name: "Dubsmash", date: "Dec 2018" },
  { name: "ixigo", date: "Jan 2019" },
  { name: "Patreon", date: "Oct 2015" },
  { name: "Last.fm", date: "Jul 2012" },
  { name: "Zoomcar", date: "Jul 2018" },
];

const TONES = ["from-cyan-400 to-blue-500", "from-violet-400 to-fuchsia-500", "from-rose-400 to-orange-400", "from-emerald-400 to-teal-500", "from-amber-300 to-orange-500", "from-sky-400 to-indigo-500", "from-pink-400 to-rose-500"];

function Row({ name, date, i }: { name: string; date: string; i: number }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-white/[.07] bg-[#0d151b]/90 p-3 shadow-[0_8px_30px_rgb(0_0_0/.25)]">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${TONES[i % TONES.length]} text-sm font-bold text-white`}>{name.slice(0, 1)}</span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold text-zinc-100">{name}</span><span className="shrink-0 font-mono text-[10px] text-zinc-500">{date}</span></p>
        <p className="truncate text-xs text-zinc-500">Data breach · emails exposed</p>
      </div>
    </li>
  );
}

/** Desktop: a tall inbox card whose rows scroll upward forever (paused on hover). */
export function HeroFeed() {
  return (
    <div aria-hidden="true" className="ebc-float relative hidden lg:block">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-cyan-400/10 via-violet-500/10 to-rose-500/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#0a1116]/90 backdrop-blur">
        <div className="flex items-center justify-between border-b border-white/[.07] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5"><span className="ebc-ping absolute inline-flex h-full w-full rounded-full bg-rose-400" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-400" /></span>
            <span className="text-sm font-semibold text-zinc-100">Some breaches we search</span>
          </div>
          <span className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-white/15" /><i className="h-2.5 w-2.5 rounded-full bg-white/15" /><i className="h-2.5 w-2.5 rounded-full bg-white/15" /></span>
        </div>
        <div className="ebc-feed-wrap ebc-feed-mask relative h-[430px] overflow-hidden px-3">
          <ul className="ebc-feed space-y-2.5 py-3">
            {[...BREACHES, ...BREACHES].map((b, i) => <Row key={`${b.name}-${i}`} {...b} i={i} />)}
          </ul>
          <div className="ebc-sweep pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-300/[.07] to-transparent" />
        </div>
        <p className="border-t border-white/[.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[.14em] text-zinc-500">Real breaches · dates as listed by LeakCheck</p>
      </div>
    </div>
  );
}

/** Mobile: one quiet horizontal ticker of the same breaches. */
export function HeroTicker() {
  return (
    <div aria-hidden="true" className="marquee edge-fade -mx-5 mt-7 overflow-hidden sm:-mx-8 lg:hidden">
      <ul className="marquee-track flex w-max gap-2">
        {[...BREACHES, ...BREACHES].map((b, i) => (
          <li key={`${b.name}-${i}`} className="flex items-center gap-2 rounded-full border border-white/[.08] bg-white/[.03] py-1.5 pl-1.5 pr-3">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${TONES[i % TONES.length]} text-[11px] font-bold text-white`}>{b.name.slice(0, 1)}</span>
            <span className="text-xs text-zinc-300">{b.name}</span><span className="font-mono text-[10px] text-zinc-500">{b.date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
