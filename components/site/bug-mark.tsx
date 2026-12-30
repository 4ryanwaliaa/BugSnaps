import { useId } from "react";

/** A pair of hinged cobalt wing cases, separate from the company logo. */
export function BugMark() {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  return (
    <svg viewBox="0 0 132 136" fill="none" aria-hidden="true" className="bug-mark">
      <defs>
        <linearGradient id={id+"wing"} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#c3f5ff"/><stop offset=".26" stopColor="#5cc3ff"/><stop offset=".55" stopColor="#2071ff"/><stop offset=".88" stopColor="#173ae9"/><stop offset="1" stopColor="#0b216e"/>
        </linearGradient>
        <linearGradient id={id+"head"} x2=".4" y2="1">
          <stop stopColor="#4483ed"/><stop offset=".4" stopColor="#143480"/><stop offset="1" stopColor="#060d37"/>
        </linearGradient>
      </defs>
      {[-1,1].map(direction => <g key={direction} transform={direction===1?"":"translate(132 0) scale(-1 1)"}>
        <path d="M57 33Q53 17 40 10" stroke="#183f88" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="39" cy="10" r="4.5" fill="#387eff"/>
        <path d="m43 60-22-13-3-16m16 43L9 78l-4 13m37 5-17 14v11" stroke="#173578" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>)}
      <ellipse cx="66" cy="49" rx="29" ry="26" fill={`url(#${id}head)`}/>
      <path d="M48 35q10-12 26-7" stroke="#b1e0ff" strokeWidth="2.5" strokeLinecap="round"/>
      <ellipse cx="66" cy="84" rx="38" ry="45" fill="#112957"/>
      {[-1,1].map(direction => <g key={direction} transform={direction===1?"":"translate(132 0) scale(-1 1)"}>
        <g className="wing">
          <path d="M63 48C34 41 21 65 26 91c4 22 20 35 35 35q4-1 3-12Z" fill={`url(#${id}wing)`} stroke="#3378fa" strokeWidth="2"/>
          <path d="M60 51C42 46 24 64 30 91" stroke="#f0fdff" strokeWidth="3" strokeLinecap="round"/>
          <path d="M39 100q7 16 19 18M59 59v45" stroke="#ccf6ff" strokeWidth="1.3" opacity=".74" strokeLinecap="round"/>
          <path d="M33 78q3-22 21-22-11 8-13 21Z" fill="white" opacity=".32"/>
        </g>
      </g>)}
    </svg>
  );
}
