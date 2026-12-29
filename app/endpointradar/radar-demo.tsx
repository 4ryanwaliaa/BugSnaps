"use client";

import { useState } from "react";
import { Laptop, Smartphone, Tv, Printer, Wifi, Router } from "lucide-react";

const sample = [
  { name: "Studio laptop", icon: Laptop, x: 27, y: 34, detail: "192.0.2.10", type: "Windows PC" },
  { name: "Personal phone", icon: Smartphone, x: 64, y: 24, detail: "192.0.2.20", type: "Phone" },
  { name: "Living room", icon: Tv, x: 79, y: 58, detail: "192.0.2.24", type: "Smart TV" },
  { name: "Office printer", icon: Printer, x: 39, y: 78, detail: "192.0.2.28", type: "Printer" },
  { name: "Gateway", icon: Router, x: 50, y: 50, detail: "192.0.2.1", type: "Router" },
];

export function RadarDemo() {
  const [selected, select] = useState(0);
  const device = sample[selected];
  return (
    <div className="er-demo ink">
      <div className="er-demo-bar">
        <span>
          <Wifi size={15} /> Sample network
        </span>
        <span>5 devices</span>
      </div>
      <div className="er-radar" role="group" aria-label="Select a sample device">
        <div className="er-sweep" />
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {sample.slice(0, -1).map((d) => (
            <path
              key={d.name}
              d={`M50 50L${d.x} ${d.y}`}
              stroke="#6fffe3"
              strokeDasharray="1 1"
              strokeWidth=".3"
            />
          ))}
        </svg>
        {sample.map(({ name, icon: Icon, x, y }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === selected}
            aria-label={name}
            title={name}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => select(i)}
          >
            <Icon size={22} />
          </button>
        ))}
      </div>
      <div className="er-detail" aria-live="polite">
        <device.icon size={23} />
        <div>
          <strong>{device.name}</strong>
          <p>{device.type}</p>
        </div>
        <code>{device.detail}</code>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">Select a device to explore sample data</p>
    </div>
  );
}
