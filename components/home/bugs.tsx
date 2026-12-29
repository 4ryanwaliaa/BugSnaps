import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * The bugs. Flat colour, one ink line, a pair of eyes: every one is drawn from
 * the same few parts, facing up, in a 64 x 64 box. Legs move in two groups of
 * three, the way real insects walk, and only while an ancestor has
 * `data-walking` (see hunt.css), so a still page has still bugs.
 */

export type BugKind = "beetle" | "ladybird" | "spider" | "moth" | "tick" | "ant";

const INK = "#0b1020";

function Legs({ pairs }: { pairs: [number, number, number][] }) {
  return (
    <>
      {[0, 1].map((group) => (
        <g key={group} className={group ? "bug-legs-b" : "bug-legs-a"} stroke="var(--bug-legs, #0b1020)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {pairs.flatMap(([y, reach, foot], i) => [
            i % 2 === group && <path key={`l${i}`} d={`M32 ${y}L${32 - reach} ${(y + foot) / 2}L${29 - reach} ${foot}`} />,
            i % 2 !== group && <path key={`r${i}`} d={`M32 ${y}L${32 + reach} ${(y + foot) / 2}L${35 + reach} ${foot}`} />,
          ])}
        </g>
      ))}
    </>
  );
}

function Eyes({ y, gap = 5.5, r = 4 }: { y: number; gap?: number; r?: number }) {
  return (
    <>
      {[-1, 1].map((side) => (
        <g key={side}>
          <circle cx={32 + side * gap} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth="2" />
          <circle cx={32 + side * gap} cy={y - 1} r={r / 2.4} fill={INK} />
        </g>
      ))}
    </>
  );
}

const feelers = <path d="M27 14Q24 6 18 5M37 14Q40 6 46 5" stroke="var(--bug-legs, #0b1020)" strokeWidth="2.6" strokeLinecap="round" fill="none" />;

const parts: Record<BugKind, (color: string) => ReactNode> = {
  beetle: (color) => (
    <>
      <Legs pairs={[[27, 18, 18], [36, 21, 38], [44, 18, 57]]} />
      {feelers}
      <path d="M22 22Q22 11 32 11T42 22Z" fill={INK} />
      <path d="M17 36Q17 21 32 21T47 36Q47 57 32 57T17 36Z" fill={color} stroke={INK} strokeWidth="3" />
      <path d="M32 22V56M24 31Q22 38 25 46M40 31Q42 38 39 46" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <Eyes y={17} />
    </>
  ),
  ladybird: (color) => (
    <>
      <Legs pairs={[[28, 21, 19], [37, 23, 38], [44, 20, 55]]} />
      {feelers}
      <circle cx="32" cy="20" r="9" fill={INK} />
      <circle cx="32" cy="38" r="18" fill={color} stroke={INK} strokeWidth="3" />
      <path d="M32 21V55" stroke={INK} strokeWidth="2.4" />
      {[[23, 33], [41, 33], [22, 43], [42, 43], [27, 50], [37, 50]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.7" fill={INK} />)}
      <Eyes y={18} />
    </>
  ),
  spider: (color) => (
    <>
      <Legs pairs={[[27, 21, 9], [30, 25, 24], [33, 25, 44], [36, 20, 59]]} />
      <ellipse cx="32" cy="43" rx="12.5" ry="14" fill={color} stroke={INK} strokeWidth="3" />
      <path d="M27 38 37 48M37 38 27 48" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="25" r="9.5" fill={color} stroke={INK} strokeWidth="3" />
      <Eyes y={22} gap={4.6} r={3.7} />
    </>
  ),
  moth: (color) => (
    <>
      {feelers}
      <g className="bug-wings">
        <path d="M31 25Q14 8 6 21T19 41Q9 44 14 53T31 45Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M33 25Q50 8 58 21T45 41Q55 44 50 53T33 45Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {[-1, 1].map((side) => <circle key={side} cx={32 + side * 16} cy="26" r="4.4" fill="#fff" stroke={INK} strokeWidth="2.4" />)}
      </g>
      <path d="M27 24Q27 14 32 14T37 24V46Q37 55 32 55T27 46Z" fill={INK} />
      <Eyes y={19} gap={4.4} r={3.4} />
    </>
  ),
  tick: (color) => (
    <>
      <Legs pairs={[[24, 17, 13], [29, 21, 27], [35, 21, 41], [40, 17, 54]]} />
      <path d="M32 9Q50 26 50 41T32 58T14 41T32 9Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M23 44Q32 52 41 44" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Eyes y={27} gap={5} r={4} />
    </>
  ),
  ant: (color) => (
    <>
      <Legs pairs={[[28, 18, 15], [32, 21, 33], [36, 18, 52]]} />
      {feelers}
      <circle cx="32" cy="18" r="8.5" fill={color} stroke={INK} strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="5.5" ry="7" fill={color} stroke={INK} strokeWidth="3" />
      <ellipse cx="32" cy="48" rx="9.5" ry="11.5" fill={color} stroke={INK} strokeWidth="3" />
      <path d="M24 45H40M24 51H40" stroke={INK} strokeWidth="2.4" />
      <Eyes y={16} gap={4.4} r={3.5} />
    </>
  ),
};

export function Bug({ kind, color, className }: { kind: BugKind; color: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={cn("bug", className)}>
      {parts[kind](color)}
    </svg>
  );
}

/** The camera corners from the BugSnaps logo. */
export function Viewfinder({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {["#fff", INK].map((stroke, i) => (
        <path key={stroke} d="M6 24V14Q6 6 14 6H24M56 6H66Q74 6 74 14V24M74 56V66Q74 74 66 74H56M24 74H14Q6 74 6 66V56" stroke={stroke} strokeWidth={i ? 5 : 10} />
      ))}
    </svg>
  );
}
