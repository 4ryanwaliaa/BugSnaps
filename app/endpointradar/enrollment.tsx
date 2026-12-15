"use client";

import { useState } from "react";
import Link from "@/components/site/content-link";

function ids(raw: string) {
  const rows = raw
    .split(/\r?\n/)
    .map((id) => id.trim())
    .filter(Boolean);
  if (!rows.length) throw Error("Paste a column of device IDs in each box.");
  if (rows.length > 10000 || rows.some((id) => id.length > 128 || /[,\t]/.test(id)))
    throw Error("Use a single column with up to 10,000 IDs of 128 characters each. Remove other columns.");
  const unique = new Set(rows);
  return { unique, repeats: rows.length - unique.size };
}

function reconcile(inventory: string, consoleList: string) {
  const assets = ids(inventory),
    sensors = ids(consoleList);
  const missing = Array.from(assets.unique).filter((id) => !sensors.unique.has(id));
  const extra = Array.from(sensors.unique).filter((id) => !assets.unique.has(id));
  return {
    total: assets.unique.size,
    matched: assets.unique.size - missing.length,
    missing,
    extra,
    assetDuplicates: assets.repeats,
    sensorDuplicates: sensors.repeats,
  };
}

const example = ["LT-101\nLT-102\nLT-103\nLT-104", "LT-101\nLT-102\nLT-102\nLT-104\nLT-105"];

export function Enrollment() {
  const [inventory, setInventory] = useState("");
  const [sensors, setSensors] = useState("");
  const [result, setResult] = useState<ReturnType<typeof reconcile>>();
  const [error, setError] = useState("");
  function clear() {
    setResult(undefined);
    setError("");
  }
  function compare(a: string, b: string) {
    clear();
    try {
      setResult(reconcile(a, b));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check your input.");
    }
  }
  return (
    <>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
        Compare your active asset inventory with an EDR console export from the same date. Paste just the common
        device ID column, one ID per line without headings. Use the same capitalization. Both lists stay in this
        tab.
      </p>
      <div className="mt-7 rounded-2xl border border-teal-300/20 bg-[#09161e] p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          {["In-scope device IDs", "EDR enrollment IDs"].map((label, i) => (
            <label className="text-sm font-medium" key={label}>
              {label}
              <textarea
                value={i ? sensors : inventory}
                onChange={(e) => {
                  clear();
                  (i ? setSensors : setInventory)(e.target.value);
                }}
                rows={5}
                placeholder={example[i]}
                autoComplete="off"
                spellCheck={false}
                className="mt-3 block w-full rounded-xl border border-white/15 bg-[#040d15] p-4 font-mono text-sm leading-relaxed"
              />
            </label>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => compare(inventory, sensors)} className="suite-btn primary">
            Compare IDs
          </button>
          <button
            type="button"
            className="suite-btn"
            onClick={() => {
              setInventory(example[0]);
              setSensors(example[1]);
              compare(example[0], example[1]);
            }}
          >
            Load example
          </button>
          <button
            type="button"
            className="cursor-pointer p-2 text-sm text-slate-300"
            onClick={() => {
              clear();
              setInventory("");
              setSensors("");
            }}
          >
            Clear IDs
          </button>
        </div>
        {error && (
          <p className="mt-4 text-amber-300" role="alert">
            {error}
          </p>
        )}
        {result && (
          <div className="mt-6 border-t border-white/15 pt-5" aria-live="polite">
            <p className="text-xl font-semibold text-teal-200">
              {result.matched} of {result.total} device IDs matched (
              {((result.matched * 100) / result.total).toFixed(2)}%)
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Excluded repeated rows from the inventory ({result.assetDuplicates}) and console (
              {result.sensorDuplicates}).
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[result.missing, result.extra].map((list, i) => (
                <div key={i}>
                  <h3 className="text-sm font-medium">
                    {i ? "Only in the console" : "Missing from the console"} ({list.length})
                  </h3>
                  <pre
                    tabIndex={0}
                    className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-black/25 p-3 text-sm"
                  >
                    {list.join("\n") || "None"}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-400">
        A match confirms only that an ID occurs in both lists. Check the last report and sensor health before
        counting a device as protected.{" "}
        <Link href="/blog/calculate-edr-coverage-from-device-inventory" className="text-teal-300">
          See the EDR coverage example
        </Link>
        .
      </p>
    </>
  );
}
