"use client";

import { useState } from "react";
import { ArrowDown, Check, Compass } from "lucide-react";

export function PlanGuide({ pack, monthly }: { pack: string; monthly: string }) {
  const choices = [
    ["Try it first", "Free scan", "Verify one website to try MyPentest. No card needed. High and critical findings are counted only.", "#plans-title"],
    ["One release", pack + " once", "Two full scans give you a first report and a second check after repairs. No renewal.", "#plans-title"],
    ["Ongoing tests", monthly + " / month", "Use MyPentest monthly for regular application testing. Review the trial and renewal terms below.", "#plans-title"],
    ["Several tools", "Compare Pro and Agency", "Combine tools or use your agency’s branding on reports. These plans charge immediately. MyOSINT is separate.", "#suite-title"],
  ];
  const [selected, setSelected] = useState(0);
  const [, name, reason, href] = choices[selected];
  return (
    <section aria-labelledby="plan-guide" className="plan-guide">
      <h2 id="plan-guide"><Compass size={20} /> What do you need?</h2>
      <div className="plan-choices">
        {choices.map(([label], i) => <button key={label} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>{label}{i === selected && <Check size={16} />}</button>)}
      </div>
      <div key={name} className="plan-choice" aria-live="polite">
        <strong>{name}</strong><p>{reason}</p>
        <a href={href}>See plan details <ArrowDown size={15} /></a>
      </div>
    </section>
  );
}
